import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, orders } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, userId } = body;

    if (!orderId || !userId) {
      return NextResponse.json({ error: "Missing orderId or userId" }, { status: 400 });
    }

    const orderRecords = await db.select().from(orders).where(
      and(eq(orders.id, orderId), eq(orders.userId, userId), eq(orders.status, "OPEN"))
    ).limit(1);

    if (orderRecords.length === 0) {
      return NextResponse.json({ error: "Open order not found or already executed" }, { status: 404 });
    }

    const ord = orderRecords[0];
    const margin = Number(ord.margin);

    // Cancel order
    await db.update(orders)
      .set({ status: "CANCELLED" })
      .where(eq(orders.id, orderId));

    // Refund locked margin
    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (userRecords.length > 0) {
      const u = userRecords[0];
      const curBal = Number(u.usdtBalance);
      const curMargin = Number(u.lockedMargin);

      await db.update(users)
        .set({
          usdtBalance: (curBal + margin).toFixed(4),
          lockedMargin: Math.max(0, curMargin - margin).toFixed(4),
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
    }

    return NextResponse.json({ success: true, message: "Order cancelled successfully." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
