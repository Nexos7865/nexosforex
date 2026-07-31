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
    const { identifier, password, isGoogle, email, name } = body;

    // Google 1-Click Login / Simulation
    if (isGoogle && email) {
      let existingUsers = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);

      if (existingUsers.length > 0) {
        const u = existingUsers[0];
        await recordLoginHistory(u.id, "google", { userAgent: req.headers.get("user-agent") || "" });
        return NextResponse.json({
          user: {
            id: u.id,
            username: u.username,
            email: u.email,
            fullName: u.fullName || name || u.username,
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
      } else {
        // Auto create Google authenticated user
        const newUserId = "usr_g_" + Math.random().toString(36).substring(2, 9);
        const username = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "") + "_" + Math.floor(100 + Math.random() * 900);
        const referralCode = "NX" + Math.random().toString(36).substring(2, 7).toUpperCase();

        const [newUser] = await db.insert(users).values({
          id: newUserId,
          username,
          email: email.toLowerCase(),
          passwordHash: "oauth_google",
          fullName: name || username,
          avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
          role: "user",
          invitationCodeUsed: "GOOGLE_DIRECT",
          myReferralCode: referralCode,
          usdtBalance: "0.0000",
          lockedMargin: "0.0000",
          kycStatus: "not_submitted",
          twoFactorEnabled: false,
          status: "active",
        }).returning();

        await recordLoginHistory(newUser.id, "google", { userAgent: req.headers.get("user-agent") || "" });
        return NextResponse.json({
          user: {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email,
            fullName: newUser.fullName,
            avatarUrl: newUser.avatarUrl,
            role: newUser.role,
            invitationCodeUsed: newUser.invitationCodeUsed,
            myReferralCode: newUser.myReferralCode,
            usdtBalance: Number(newUser.usdtBalance),
            lockedMargin: Number(newUser.lockedMargin),
            kycStatus: newUser.kycStatus,
            twoFactorEnabled: newUser.twoFactorEnabled,
            status: newUser.status,
            phone: newUser.phone || "",
            country: newUser.country || "",
          }
        });
      }
    }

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
    if (u.passwordHash !== password && u.passwordHash !== "oauth_google") {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    await recordLoginHistory(u.id, "email", { userAgent: req.headers.get("user-agent") || "" });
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
