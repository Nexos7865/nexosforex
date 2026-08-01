import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, transactions, withdrawalRequests } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, asset = "USDT", network = "TRC20", address, amount } = body;

    if (!userId || !address || !amount) {
      return NextResponse.json({ error: "Missing required withdrawal details." }, { status: 400 });
    }

    const numAmount = Number(amount);
    if (numAmount < 20) {
      return NextResponse.json({ error: "Minimum withdrawal amount is 20.00 USDT." }, { status: 400 });
    }

    const fee = 2.00; // Fixed network gas fee

    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (userRecords.length === 0) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const u = userRecords[0];
    const available = Number(u.usdtBalance);

    if (available < (numAmount + fee)) {
      return NextResponse.json({
        error: `Insufficient balance. Available: $${available.toFixed(2)}, Required: $${(numAmount + fee).toFixed(2)} (including $2 network fee).`
      }, { status: 400 });
    }

    // Deduct available balance
    const newBal = available - (numAmount + fee);
    await db.update(users)
      .set({
        usdtBalance: newBal.toFixed(4),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    const txId = "tx_w_" + Math.random().toString(36).substring(2, 10);
    const txHash = "0x" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    const [tx] = await db.insert(transactions).values({
      id: txId,
      userId,
      type: "WITHDRAWAL",
      asset,
      amount: (-numAmount).toFixed(4),
      fee: fee.toFixed(4),
      balanceBefore: available.toFixed(4),
      balanceAfter: newBal.toFixed(4),
      status: "PENDING",
      network,
      address,
      txHash,
      description: `Withdrawal of ${numAmount} ${asset} via ${network} to ${address.substring(0, 8)}...`,
    }).returning();

    await db.insert(withdrawalRequests).values({
      id: `wdreq_${Math.random().toString(36).substring(2, 10)}`,
      userId,
      amount: numAmount.toFixed(4),
      currency: asset,
      walletAddress: address,
      network,
      status: "PENDING",
      notes: "User initiated withdrawal request",
      txHash,
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      transaction: tx,
      newBalance: newBal,
      message: `Withdrawal request for ${numAmount} USDT submitted! Status: Under Security Review.`,
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
