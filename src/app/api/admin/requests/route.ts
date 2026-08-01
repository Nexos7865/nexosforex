import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { supportMessages, transactions, users } from "@/db/schema";
import { eq, or, desc } from "drizzle-orm";

export async function GET() {
  try {
    const requests = await db.select()
      .from(supportMessages)
      .where(or(eq(supportMessages.category, "deposit"), eq(supportMessages.category, "withdrawal")))
      .orderBy(desc(supportMessages.createdAt));

    return NextResponse.json({ requests });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, userId, amount, reason, requestId } = body;

    if (!userId || !amount) {
      return NextResponse.json({ error: "Missing userId or amount" }, { status: 400 });
    }

    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (userRecords.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const u = userRecords[0];
    const numericAmount = Number(amount);
    const normalizedReason = reason || "Admin processed via support desk";

    if (action === "process_deposit") {
      const newBalance = Number(u.usdtBalance) + numericAmount;
      await db.update(users)
        .set({ usdtBalance: newBalance.toFixed(4), updatedAt: new Date() })
        .where(eq(users.id, userId));

      await db.insert(transactions).values({
        id: `tx_req_dep_${Math.random().toString(36).substring(2, 10)}`,
        userId,
        type: "DEPOSIT",
        asset: "USDT",
        amount: numericAmount.toFixed(4),
        fee: "0.0000",
        status: "COMPLETED",
        network: "ADMIN_SUPPORT",
        description: `Deposit request processed by admin: ${normalizedReason}`,
      });

      if (requestId) {
        await db.update(supportMessages)
          .set({ message: `${requestId}: Processed by admin` })
          .where(eq(supportMessages.id, requestId));
      }

      return NextResponse.json({ success: true, message: `Deposit request processed and ${numericAmount} USDT credited.` });
    }

    if (action === "process_withdrawal") {
      const newBalance = Math.max(0, Number(u.usdtBalance) - numericAmount);
      await db.update(users)
        .set({ usdtBalance: newBalance.toFixed(4), updatedAt: new Date() })
        .where(eq(users.id, userId));

      await db.insert(transactions).values({
        id: `tx_req_wd_${Math.random().toString(36).substring(2, 10)}`,
        userId,
        type: "WITHDRAWAL",
        asset: "USDT",
        amount: `-${numericAmount.toFixed(4)}`,
        fee: "0.0000",
        status: "COMPLETED",
        network: "ADMIN_SUPPORT",
        description: `Withdrawal request processed by admin: ${normalizedReason}`,
      });

      if (requestId) {
        await db.update(supportMessages)
          .set({ message: `${requestId}: Processed by admin` })
          .where(eq(supportMessages.id, requestId));
      }

      return NextResponse.json({ success: true, message: `Withdrawal request processed and ${numericAmount} USDT debited.` });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
