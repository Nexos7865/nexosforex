import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const userId = searchParams.get("userId");
  const status = searchParams.get("status");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    let query = db.select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    const allOrders = await query;

    const filtered = status && status !== "ALL" 
      ? allOrders.filter(o => o.status === status)
      : allOrders;

    return NextResponse.json({
      orders: filtered.map(o => ({
        id: o.id,
        symbol: o.symbol,
        marketType: o.marketType,
        side: o.side,
        orderType: o.orderType,
        status: o.status,
        price: Number(o.price),
        amount: Number(o.amount),
        totalUsdt: Number(o.totalUsdt),
        leverage: o.leverage,
        margin: Number(o.margin),
        takeProfit: o.takeProfit ? Number(o.takeProfit) : null,
        stopLoss: o.stopLoss ? Number(o.stopLoss) : null,
        exitPrice: o.exitPrice ? Number(o.exitPrice) : null,
        realizedPnl: Number(o.realizedPnl),
        feeUsdt: Number(o.feeUsdt),
        createdAt: o.createdAt,
        closedAt: o.closedAt,
      }))
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
