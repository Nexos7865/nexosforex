import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, orders, positions, transactions } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      userId,
      symbol,
      marketType = "crypto",
      side, // "BUY" | "SELL"
      orderType = "MARKET", // "MARKET" | "LIMIT"
      price,
      amount, // quantity
      leverage = 10,
      takeProfit,
      stopLoss,
    } = body;

    if (!userId || !symbol || !side || !price || !amount) {
      return NextResponse.json({ error: "Missing required trading order parameters." }, { status: 400 });
    }

    const numPrice = Number(price);
    const numAmount = Number(amount);
    const numLeverage = Math.max(1, Math.min(100, Number(leverage)));
    const totalUsdt = numPrice * numAmount;
    const requiredMargin = totalUsdt / numLeverage;
    const feeUsdt = totalUsdt * 0.0005; // 0.05% broker fee

    // Check user balance
    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (userRecords.length === 0) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const u = userRecords[0];
    const currentBalance = Number(u.usdtBalance);
    const currentMargin = Number(u.lockedMargin);

    if (currentBalance < (requiredMargin + feeUsdt)) {
      return NextResponse.json({
        error: `Insufficient available USDT balance. Required: $${(requiredMargin + feeUsdt).toFixed(2)}, Available: $${currentBalance.toFixed(2)}`
      }, { status: 400 });
    }

    const orderId = "ord_" + Math.random().toString(36).substring(2, 10);
    const positionId = "pos_" + Math.random().toString(36).substring(2, 10);

    // Calculate estimated liquidation price
    let liquidationPrice = 0;
    if (side === "BUY") {
      liquidationPrice = numPrice * (1 - (1 / numLeverage) * 0.9);
    } else {
      liquidationPrice = numPrice * (1 + (1 / numLeverage) * 0.9);
    }

    const isMarket = orderType === "MARKET";

    // Deduct margin + fee from USDT balance, increase locked margin
    const newBalance = Math.max(0, currentBalance - requiredMargin - feeUsdt);
    const newLockedMargin = currentMargin + requiredMargin;

    await db.update(users)
      .set({
        usdtBalance: newBalance.toFixed(4),
        lockedMargin: newLockedMargin.toFixed(4),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    // Save Order
    const [createdOrder] = await db.insert(orders).values({
      id: orderId,
      userId,
      symbol,
      marketType,
      side,
      orderType,
      status: isMarket ? "FILLED" : "OPEN",
      price: numPrice.toFixed(6),
      amount: numAmount.toFixed(6),
      totalUsdt: totalUsdt.toFixed(4),
      leverage: numLeverage,
      margin: requiredMargin.toFixed(4),
      takeProfit: takeProfit ? Number(takeProfit).toFixed(6) : null,
      stopLoss: stopLoss ? Number(stopLoss).toFixed(6) : null,
      feeUsdt: feeUsdt.toFixed(4),
    }).returning();

    // If Market order, immediately create an active position
    let createdPosition = null;
    if (isMarket) {
      const [pos] = await db.insert(positions).values({
        id: positionId,
        userId,
        orderId,
        symbol,
        side: side === "BUY" ? "LONG" : "SHORT",
        entryPrice: numPrice.toFixed(6),
        currentPrice: numPrice.toFixed(6),
        amount: numAmount.toFixed(6),
        leverage: numLeverage,
        margin: requiredMargin.toFixed(4),
        liquidationPrice: Math.max(0, liquidationPrice).toFixed(6),
        unrealizedPnl: "0.0000",
        pnlPercentage: "0.00",
        takeProfit: takeProfit ? Number(takeProfit).toFixed(6) : null,
        stopLoss: stopLoss ? Number(stopLoss).toFixed(6) : null,
        status: "OPEN",
      }).returning();
      createdPosition = pos;
    }

    // Record fee transaction
    await db.insert(transactions).values({
      id: "tx_" + Math.random().toString(36).substring(2, 10),
      userId,
      type: "TRADE_PROFIT", // trading operation
      asset: "USDT",
      amount: (-feeUsdt).toFixed(4),
      fee: feeUsdt.toFixed(4),
      status: "COMPLETED",
      network: "INTERNAL",
      description: `Trading fee for ${side} ${numAmount} ${symbol} @ ${numPrice} (${numLeverage}x)`,
    });

    return NextResponse.json({
      success: true,
      order: createdOrder,
      position: createdPosition,
      newBalance,
      newLockedMargin,
      message: `${isMarket ? "Market" : "Limit"} ${side} order placed successfully!`,
    });

  } catch (error: any) {
    console.error("Order placement error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
