import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, referrals } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (userRecords.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const u = userRecords[0];

    const refRecords = await db.select()
      .from(referrals)
      .where(eq(referrals.referrerId, userId))
      .orderBy(desc(referrals.createdAt));

    const totalEarned = refRecords.reduce((acc, curr) => acc + Number(curr.bonusEarned), 0);
    const totalVolume = refRecords.reduce((acc, curr) => acc + Number(curr.tradingVolume), 0);

    return NextResponse.json({
      referralCode: u.myReferralCode,
      referralLink: `https://nexosforex.com/auth?ref=${u.myReferralCode}`,
      stats: {
        totalReferred: refRecords.length,
        totalEarned,
        totalTradingVolume: totalVolume,
        commissionRate: "25%",
        vipTier: refRecords.length >= 5 ? "Diamond Partner" : refRecords.length >= 2 ? "Gold Partner" : "Standard Affiliate",
      },
      referrals: refRecords.map(r => ({
        id: r.id,
        referredUsername: r.referredUsername,
        bonusEarned: Number(r.bonusEarned),
        tradingVolume: Number(r.tradingVolume),
        status: r.status,
        createdAt: r.createdAt,
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
