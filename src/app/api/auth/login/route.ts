import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";
import { recordLoginHistory } from "@/lib/db-helpers";

export async function POST(req: NextRequest) {
  await seedDatabase();
  try {
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json({ error: "Username/Email and password are required" }, { status: 400 });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    
    // Find by username or email
    const userRecords = await db.select().from(users).where(
      or(eq(users.email, cleanIdentifier), eq(users.username, cleanIdentifier))
    ).limit(1);

    if (userRecords.length === 0) {
      return NextResponse.json({ error: "No account found with this username or email" }, { status: 404 });
    }

    const u = userRecords[0];

    // Simple password check (for production hashes or sandbox demo)
    if (u.passwordHash !== password) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    await recordLoginHistory(u.id, "email", { userAgent: req.headers.get("user-agent") || "" });
    const res = NextResponse.json({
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
    res.cookies.set("nexos_user_id", u.id, { path: "/", maxAge: 60 * 60 * 24 * 7, sameSite: "lax" });
    return res;

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
