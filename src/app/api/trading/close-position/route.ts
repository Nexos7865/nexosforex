import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, orders, positions, transactions } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { positionId, userId, currentExitPrice } = body;

    if (!positionId || !userId) {
      return NextResponse.json({ error: "Missing positionId or userId" }, { status: 400 });
    }

    // Find position
    const posRecords = await db.select().from(positions).where(
      and(eq(positions.id, positionId), eq(positions.userId, userId), eq(positions.status, "OPEN"))
    ).limit(1);

    if (posRecords.length === 0) {
      return NextResponse.json({ error: "Active position not found" }, { status: 404 });
    }

    const pos = posRecords[0];
    const entryPrice = Number(pos.entryPrice);
    const amount = Number(pos.amount);
    const margin = Number(pos.margin);
    const leverage = Number(pos.leverage);
    const exitPrice = currentExitPrice ? Number(currentExitPrice) : entryPrice;

    // Calculate Realized PnL
    let pnl = 0;
    if (pos.side === "LONG") {
      pnl = (exitPrice - entryPrice) * amount;
    } else {
      pnl = (entryPrice - exitPrice) * amount;
    }

    const closeFee = (exitPrice * amount) * 0.0005;
    const finalPnl = pnl - closeFee;

    // Update position status to CLOSED
    await db.update(positions)
      .set({
        status: "CLOSED",
        currentPrice: exitPrice.toFixed(6),
        unrealizedPnl: pnl.toFixed(4),
        pnlPercentage: ((pnl / margin) * 100).toFixed(2),
        updatedAt: new Date(),
      })
      .where(eq(positions.id, positionId));

    // Update parent order if exists
    if (pos.orderId) {
      await db.update(orders)
        .set({
          status: "CLOSED",
          exitPrice: exitPrice.toFixed(6),
          realizedPnl: finalPnl.toFixed(4),
          closedAt: new Date(),
        })
        .where(eq(orders.id, pos.orderId));
    }

    // Return Margin + PnL to user balance, reduce locked margin
    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (userRecords.length > 0) {
      const u = userRecords[0];
      const curBal = Number(u.usdtBalance);
      const curMargin = Number(u.lockedMargin);

      // Refund margin + PnL
      const newBal = Math.max(0, curBal + margin + finalPnl);
      const newMargin = Math.max(0, curMargin - margin);

      await db.update(users)
        .set({
          usdtBalance: newBal.toFixed(4),
          lockedMargin: newMargin.toFixed(4),
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      // Record transaction
      await db.insert(transactions).values({
        id: "tx_" + Math.random().toString(36).substring(2, 10),
        userId,
        type: finalPnl >= 0 ? "TRADE_PROFIT" : "TRADE_LOSS",
        asset: "USDT",
        amount: finalPnl.toFixed(4),
        fee: closeFee.toFixed(4),
        status: "COMPLETED",
        network: "INTERNAL",
        description: `Closed ${pos.side} ${pos.symbol} position @ ${exitPrice} (${finalPnl >= 0 ? "+" : ""}${finalPnl.toFixed(2)} USDT)`,
      });

      return NextResponse.json({
        success: true,
        realizedPnl: finalPnl,
        pnlPercentage: (pnl / margin) * 100,
        newBalance: newBal,
        newLockedMargin: newMargin,
        message: `Position closed! Realized P&L: ${finalPnl >= 0 ? "+" : ""}$${finalPnl.toFixed(2)}`,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
