import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { transactions, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const list = await db.select()
      .from(transactions)
      .where(eq(transactions.type, "WITHDRAWAL"))
      .orderBy(desc(transactions.createdAt));

    return NextResponse.json({ withdrawals: list });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transactionId, status, adminNotes } = body; // 'COMPLETED' | 'REJECTED'

    if (!transactionId || !status) {
      return NextResponse.json({ error: "Missing transactionId or status" }, { status: 400 });
    }

    const txRecords = await db.select().from(transactions).where(eq(transactions.id, transactionId)).limit(1);
    if (txRecords.length === 0) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    const tx = txRecords[0];

    // If rejected, refund the deducted amount + fee back to the user
    if (status === "REJECTED" && tx.status === "PENDING") {
      const userRecords = await db.select().from(users).where(eq(users.id, tx.userId)).limit(1);
      if (userRecords.length > 0) {
        const u = userRecords[0];
        const refundAmount = Math.abs(Number(tx.amount)) + Number(tx.fee);
        const newBal = Number(u.usdtBalance) + refundAmount;

        await db.update(users)
          .set({ usdtBalance: newBal.toFixed(4), updatedAt: new Date() })
          .where(eq(users.id, tx.userId));
      }
    }

    await db.update(transactions)
      .set({
        status,
        description: adminNotes ? `${tx.description} (${adminNotes})` : tx.description,
      })
      .where(eq(transactions.id, transactionId));

    return NextResponse.json({
      success: true,
      message: `Withdrawal has been marked as ${status}.`,
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
