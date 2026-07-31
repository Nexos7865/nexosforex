import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, invitationCodes, transactions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

export async function POST(req: NextRequest) {
  await seedDatabase();
  try {
    const body = await req.json();
    const { username, email, password, invitationCode, fullName } = body;

    if (!username || !email || !password || !invitationCode) {
      return NextResponse.json({ error: "All fields including Invitation Code are required." }, { status: 400 });
    }

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    const cleanEmail = email.trim().toLowerCase();
    const cleanInvCode = invitationCode.trim().toUpperCase();

    // Check if user or email already exists
    const existingUser = await db.select().from(users).where(eq(users.username, cleanUsername)).limit(1);
    if (existingUser.length > 0) {
      return NextResponse.json({ error: "Username is already taken. Please choose another." }, { status: 400 });
    }

    const existingEmail = await db.select().from(users).where(eq(users.email, cleanEmail)).limit(1);
    if (existingEmail.length > 0) {
      return NextResponse.json({ error: "Email is already registered. Please sign in." }, { status: 400 });
    }

    // Verify invitation code from `invitation_codes` table OR existing user referral code
    let validBonus = 50.00;
    let invValid = false;

    const codeRecord = await db.select().from(invitationCodes).where(eq(invitationCodes.code, cleanInvCode)).limit(1);
    
    if (codeRecord.length > 0 && codeRecord[0].isActive) {
      invValid = true;
      validBonus = Number(codeRecord[0].bonusUsdt) || 50.00;
      // Increment usage
      await db.update(invitationCodes)
        .set({ usedCount: codeRecord[0].usedCount + 1 })
        .where(eq(invitationCodes.id, codeRecord[0].id));
    } else {
      // Check user referral code
      const referrer = await db.select().from(users).where(eq(users.myReferralCode, cleanInvCode)).limit(1);
      if (referrer.length > 0) {
        invValid = true;
        validBonus = 25.00;
      }
    }

    if (!invValid) {
      return NextResponse.json({
        error: "Invalid or expired Invitation Code. Try official code: 'NEXOS2026' or 'VIPFOREX'."
      }, { status: 400 });
    }

    // Create user
    const newUserId = "usr_" + Math.random().toString(36).substring(2, 10);
    const myReferralCode = "NX_" + Math.random().toString(36).substring(2, 7).toUpperCase();
    const initialUsdt = 10000 + validBonus; // Base demo grant + invite bonus

    const [newUser] = await db.insert(users).values({
      id: newUserId,
      username: cleanUsername,
      email: cleanEmail,
      passwordHash: password,
      fullName: fullName || username,
      avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
      role: "user",
      invitationCodeUsed: cleanInvCode,
      myReferralCode: myReferralCode,
      usdtBalance: initialUsdt.toFixed(4),
      lockedMargin: "0.0000",
      kycStatus: "not_submitted",
      twoFactorEnabled: false,
      status: "active",
    }).returning();

    // Log bonus transaction
    await db.insert(transactions).values({
      id: "tx_" + Math.random().toString(36).substring(2, 10),
      userId: newUser.id,
      type: "REFERRAL_BONUS",
      asset: "USDT",
      amount: validBonus.toFixed(4),
      fee: "0.0000",
      status: "COMPLETED",
      network: "INTERNAL",
      description: `Welcome bonus applied with code ${cleanInvCode}`,
    });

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
      }
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
