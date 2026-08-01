import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { invitationCodes } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const list = await db.select()
      .from(invitationCodes)
      .orderBy(desc(invitationCodes.createdAt));

    return NextResponse.json({ invitationCodes: list });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, id, code, description, bonusUsdt = "50.00", maxUses = 100 } = body;

    // Toggle active status
    if (action === "toggle_status" && id) {
      const existing = await db.select().from(invitationCodes).where(eq(invitationCodes.id, id)).limit(1);
      if (existing.length > 0) {
        await db.update(invitationCodes)
          .set({ isActive: !existing[0].isActive })
          .where(eq(invitationCodes.id, id));
        return NextResponse.json({ success: true, message: "Invitation code status updated." });
      }
    }

    // Delete code
    if (action === "delete" && id) {
      await db.delete(invitationCodes).where(eq(invitationCodes.id, id));
      return NextResponse.json({ success: true, message: "Invitation code deleted." });
    }

    // Create new code
    if (!code) {
      return NextResponse.json({ error: "Code name is required" }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();
    const codeId = "inv_" + Math.random().toString(36).substring(2, 9);

    const [newCode] = await db.insert(invitationCodes).values({
      id: codeId,
      code: cleanCode,
      description: description || `Special Promo Code with $${bonusUsdt} grant`,
      bonusUsdt: Number(bonusUsdt).toFixed(2),
      maxUses: Number(maxUses),
      usedCount: 0,
      isActive: true,
      createdBy: "admin",
    }).returning();

    return NextResponse.json({
      success: true,
      invitationCode: newCode,
      message: `Invitation code ${cleanCode} created successfully!`,
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
