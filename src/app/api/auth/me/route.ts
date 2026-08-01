import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export async function GET(req: NextRequest) {
  await seedDatabase();
  const searchParams = req.nextUrl.searchParams;
  const userId = searchParams.get("userId") || req.cookies.get("nexos_user_id")?.value;

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (userRecords.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const u = userRecords[0];
    return NextResponse.json({
      user: {
        id: u.id,
        username: u.username,
        email: u.email,
        fullName: u.fullName || u.username,
        avatarUrl: u.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
        role: u.role,
        invitationCodeUsed: u.invitationCodeUsed,
        myReferralCode: u.myReferralCode,
        usdtBalance: Number(u.usdtBalance),
        lockedMargin: Number(u.lockedMargin),
        kycStatus: u.kycStatus,
        twoFactorEnabled: u.twoFactorEnabled,
        status: u.status,
        phone: u.phone || "",
        country: u.country || "",
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
