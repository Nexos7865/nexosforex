import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { supportMessages, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    const messages = await db.select()
      .from(supportMessages)
      .where(eq(supportMessages.userId, userId))
      .orderBy(supportMessages.createdAt);

    return NextResponse.json({ messages });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, message, category = "general" } = body;

    if (!userId || !message) {
      return NextResponse.json({ error: "Message content is required" }, { status: 400 });
    }

    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const userName = userRecords.length > 0 ? userRecords[0].username : "Trader";

    const userMsgId = "msg_u_" + Math.random().toString(36).substring(2, 10);
    const [userMsg] = await db.insert(supportMessages).values({
      id: userMsgId,
      userId,
      sender: "user",
      senderName: userName,
      message,
      category,
      isRead: false,
    }).returning();

    // Generate intelligent instant support agent response based on context
    let botReply = "";
    const lower = message.toLowerCase();

    if (category === "deposit" || lower.includes("deposit") || lower.includes("fund") || lower.includes("recharge")) {
      botReply = `Hello ${userName}! 👋 NexosForex automated OTC deposit portal is ready. For direct crypto deposit (USDT TRC20/ERC20) or fast wire bank transfers, please send to our official escrow address or reply with your preferred payment method. A VIP account manager is reviewing this session.`;
    } else if (lower.includes("kyc") || lower.includes("verify") || lower.includes("document")) {
      botReply = `Hi ${userName}, our compliance desk reviews KYC submissions 24/7. Once submitted on the KYC page, verification takes typically 10-30 minutes. Let us know if you need to update any document.`;
    } else if (lower.includes("withdraw") || lower.includes("payout")) {
      botReply = `Withdrawals are processed instantly upon admin verification. Standard network processing takes under 15 minutes for USDT TRC20.`;
    } else {
      botReply = `Thank you for contacting NexosForex 24/7 VIP Trading Support. An institutional account specialist has joined this chat. How can we best assist your trade execution today?`;
    }

    const agentMsgId = "msg_s_" + Math.random().toString(36).substring(2, 10);
    const [supportMsg] = await db.insert(supportMessages).values({
      id: agentMsgId,
      userId,
      sender: "support",
      senderName: "Nexos VIP Concierge",
      message: botReply,
      category,
      isRead: true,
    }).returning();

    return NextResponse.json({
      userMessage: userMsg,
      supportReply: supportMsg,
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
