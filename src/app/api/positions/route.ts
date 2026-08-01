import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { positions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    const userPositions = await db.select()
      .from(positions)
      .where(eq(positions.userId, userId))
      .orderBy(desc(positions.createdAt));

    const activePositions = userPositions.filter(p => p.status === "OPEN");

    return NextResponse.json({
      positions: activePositions.map(p => ({
        id: p.id,
        orderId: p.orderId,
        symbol: p.symbol,
        side: p.side,
        entryPrice: Number(p.entryPrice),
        currentPrice: Number(p.currentPrice),
        amount: Number(p.amount),
        leverage: p.leverage,
        margin: Number(p.margin),
        liquidationPrice: Number(p.liquidationPrice),
        unrealizedPnl: Number(p.unrealizedPnl),
        pnlPercentage: Number(p.pnlPercentage),
        takeProfit: p.takeProfit ? Number(p.takeProfit) : null,
        stopLoss: p.stopLoss ? Number(p.stopLoss) : null,
        status: p.status,
        createdAt: p.createdAt,
      }))
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
