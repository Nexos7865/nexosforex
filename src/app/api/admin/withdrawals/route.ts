import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { transactions, users, withdrawalRequests } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const list = await db.select()
      .from(withdrawalRequests)
      .orderBy(desc(withdrawalRequests.createdAt));

    return NextResponse.json({ withdrawals: list });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { requestId, status, adminNotes, rejectionReason } = body; // 'COMPLETED' | 'REJECTED'

    if (!requestId || !status) {
      return NextResponse.json({ error: "Missing requestId or status" }, { status: 400 });
    }

    const requestRecords = await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.id, requestId)).limit(1);
    if (requestRecords.length === 0) {
      return NextResponse.json({ error: "Withdrawal request not found" }, { status: 404 });
    }

    const request = requestRecords[0];

    const userRecords = await db.select().from(users).where(eq(users.id, request.userId)).limit(1);
    if (userRecords.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = userRecords[0];
    const withdrawAmount = Number(request.amount);

    if (status === "COMPLETED") {
      const newBalance = Math.max(0, Number(user.usdtBalance) - withdrawAmount);

      await db.update(users)
        .set({ usdtBalance: newBalance.toFixed(4), updatedAt: new Date() })
        .where(eq(users.id, request.userId));

      await db.update(withdrawalRequests)
        .set({ status: "COMPLETED", processedAt: new Date(), processedBy: body.adminId || "admin", notes: adminNotes || request.notes })
        .where(eq(withdrawalRequests.id, requestId));

      await db.insert(transactions).values({
        id: `tx_wd_${Math.random().toString(36).substring(2, 10)}`,
        userId: request.userId,
        type: "WITHDRAWAL",
        asset: request.currency,
        amount: (-withdrawAmount).toFixed(4),
        fee: "0.0000",
        balanceBefore: Number(user.usdtBalance).toFixed(4),
        balanceAfter: newBalance.toFixed(4),
        reason: adminNotes || "Withdrawal approved",
        adminId: body.adminId || "admin",
        status: "COMPLETED",
        network: request.network,
        address: request.walletAddress,
        txHash: request.txHash || "",
        description: `Approved withdrawal request ${requestId}`,
      });

      return NextResponse.json({ success: true, message: "Withdrawal has been approved." });
    }

    if (status === "REJECTED") {
      if (request.status === "PENDING") {
        const refundAmount = Number(request.amount);
        const newBalance = Number(user.usdtBalance) + refundAmount;

        await db.update(users)
          .set({ usdtBalance: newBalance.toFixed(4), updatedAt: new Date() })
          .where(eq(users.id, request.userId));
      }

      await db.update(withdrawalRequests)
        .set({ status: "REJECTED", processedAt: new Date(), processedBy: body.adminId || "admin", rejectionReason: rejectionReason || "Rejected by admin", notes: adminNotes || request.notes })
        .where(eq(withdrawalRequests.id, requestId));

      return NextResponse.json({ success: true, message: "Withdrawal has been rejected." });
    }

    return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
