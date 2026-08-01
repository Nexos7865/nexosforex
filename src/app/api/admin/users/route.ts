import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, transactions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
    return NextResponse.json({
      users: allUsers.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        fullName: u.fullName,
        role: u.role,
        usdtBalance: Number(u.usdtBalance),
        lockedMargin: Number(u.lockedMargin),
        kycStatus: u.kycStatus,
        myReferralCode: u.myReferralCode,
        invitationCodeUsed: u.invitationCodeUsed,
        status: u.status,
        createdAt: u.createdAt,
      }))
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, userId, amount, status, role } = body;

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (userRecords.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const u = userRecords[0];

    // Adjust Balance
    if (action === "adjust_balance" && amount !== undefined) {
      const adjustment = Number(amount);
      const currentBalance = Number(u.usdtBalance);
      const newBal = currentBalance + adjustment;

      if (adjustment < 0 && newBal < 0) {
        return NextResponse.json({ error: "Insufficient balance to deduct this amount." }, { status: 400 });
      }

      await db.update(users)
        .set({ usdtBalance: newBal.toFixed(4), updatedAt: new Date() })
        .where(eq(users.id, userId));

      await db.insert(transactions).values({
        id: "tx_adm_" + Math.random().toString(36).substring(2, 9),
        userId,
        type: adjustment >= 0 ? "DEPOSIT" : "WITHDRAWAL",
        asset: "USDT",
        amount: adjustment.toFixed(4),
        fee: "0.0000",
        balanceBefore: currentBalance.toFixed(4),
        balanceAfter: newBal.toFixed(4),
        reason: `Admin balance adjustment: ${adjustment >= 0 ? "+" : ""}${adjustment} USDT`,
        adminId: body.adminId || "admin",
        status: "COMPLETED",
        network: "ADMIN_ADJUSTMENT",
        description: `Admin manual balance adjustment`,
      });

      return NextResponse.json({
        success: true,
        message: `User balance adjusted. New balance: $${newBal.toFixed(2)} USDT`,
      });
    }

    // Toggle user status
    if (action === "update_status" && status) {
      await db.update(users).set({ status }).where(eq(users.id, userId));
      return NextResponse.json({ success: true, message: `User status set to ${status}` });
    }

    // Toggle role
    if (action === "update_role" && role) {
      await db.update(users).set({ role }).where(eq(users.id, userId));
      return NextResponse.json({ success: true, message: `User role set to ${role}` });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
