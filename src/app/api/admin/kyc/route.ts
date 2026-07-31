import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { kycSubmissions, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

// GET all KYC submissions
export async function GET() {
  try {
    const list = await db.select()
      .from(kycSubmissions)
      .orderBy(desc(kycSubmissions.submittedAt));

    return NextResponse.json({ submissions: list });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST approve / reject KYC
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { submissionId, status, adminNotes, adminId } = body;

    if (!submissionId || !status) {
      return NextResponse.json({ error: "Missing submissionId or status" }, { status: 400 });
    }

    const subRecords = await db.select().from(kycSubmissions).where(eq(kycSubmissions.id, submissionId)).limit(1);
    if (subRecords.length === 0) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    const sub = subRecords[0];

    // Update submission
    await db.update(kycSubmissions)
      .set({
        status,
        adminNotes: adminNotes || (status === "verified" ? "Approved by Admin" : "Rejected by Admin"),
        reviewedAt: new Date(),
        reviewedBy: adminId || "admin",
      })
      .where(eq(kycSubmissions.id, submissionId));

    // Update user's KYC status
    await db.update(users)
      .set({
        kycStatus: status === "verified" ? "verified" : "rejected",
        updatedAt: new Date(),
      })
      .where(eq(users.id, sub.userId));

    return NextResponse.json({
      success: true,
      message: `KYC submission for ${sub.fullName} marked as ${status.toUpperCase()}!`,
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
