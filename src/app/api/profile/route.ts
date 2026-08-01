import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureProfileColumns } from "@/lib/db-helpers";

function serializeUser(u: typeof users.$inferSelect) {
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
  };
}

export async function PATCH(req: NextRequest) {
  try {
    await ensureProfileColumns();
    const body = await req.json();
    const { userId, fullName, phone, country, avatarUrl } = body;

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const existing = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (existing.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof fullName === "string") updates.fullName = fullName.trim();
    if (typeof phone === "string") updates.phone = phone.trim();
    if (typeof country === "string") updates.country = country.trim();
    if (typeof avatarUrl === "string" && avatarUrl.length > 0) updates.avatarUrl = avatarUrl;

    const [updated] = await db.update(users).set(updates).where(eq(users.id, userId)).returning();

    return NextResponse.json({ user: serializeUser(updated) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
