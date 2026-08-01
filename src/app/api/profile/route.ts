import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

function buildUserResponse(u: any) {
  return {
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
    createdAt: u.createdAt,
  };
}

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId") || req.cookies.get("nexos_user_id")?.value;

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (userRecords.length === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ user: buildUserResponse(userRecords[0]) });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, fullName, phone, country, avatarUrl } = body;

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (userRecords.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await db.update(users).set({
      fullName: fullName || userRecords[0].fullName,
      phone: phone || userRecords[0].phone,
      country: country || userRecords[0].country,
      avatarUrl: avatarUrl || userRecords[0].avatarUrl,
      updatedAt: new Date(),
    }).where(eq(users.id, userId));

    const updated = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    return NextResponse.json({ user: buildUserResponse(updated[0]) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
