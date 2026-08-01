import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, kycSubmissions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

// GET KYC status
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    const submissions = await db.select()
      .from(kycSubmissions)
      .where(eq(kycSubmissions.userId, userId))
      .orderBy(desc(kycSubmissions.submittedAt))
      .limit(1);

    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    return NextResponse.json({
      kycStatus: user.length > 0 ? user[0].kycStatus : "not_submitted",
      submission: submissions.length > 0 ? submissions[0] : null,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST submit KYC verification
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      userId,
      fullName,
      dateOfBirth,
      country,
      idType,
      idNumber,
      documentFrontUrl,
      documentBackUrl = "",
      selfieUrl,
      residentialAddress,
    } = body;

    if (!userId || !fullName || !idType || !idNumber || !residentialAddress) {
      return NextResponse.json({ error: "Please fill in all required KYC verification details." }, { status: 400 });
    }

    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (user.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const subId = "kyc_" + Math.random().toString(36).substring(2, 10);
    const fallbackDoc = documentFrontUrl || "https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80";
    const fallbackSelfie = selfieUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80";

    const [sub] = await db.insert(kycSubmissions).values({
      id: subId,
      userId,
      userEmail: user[0].email,
      fullName,
      dateOfBirth: dateOfBirth || "1995-01-01",
      country: country || "International",
      idType,
      idNumber,
      documentFrontUrl: fallbackDoc,
      documentBackUrl: documentBackUrl || "",
      selfieUrl: fallbackSelfie,
      residentialAddress,
      status: "pending",
      adminNotes: "Submitted by user. Verification in progress.",
    }).returning();

    // Update user KYC status to 'pending'
    await db.update(users)
      .set({ kycStatus: "pending", updatedAt: new Date() })
      .where(eq(users.id, userId));

    return NextResponse.json({
      success: true,
      submission: sub,
      message: "KYC documents submitted successfully! Admin will review within 24 hours.",
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
