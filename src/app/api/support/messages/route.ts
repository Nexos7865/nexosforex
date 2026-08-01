import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { chatMessages, chatSessions, users } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";

async function getOrCreateSession(userId: string, category: string) {
  const existing = await db.select()
    .from(chatSessions)
    .where(and(eq(chatSessions.userId, userId), eq(chatSessions.status, "open")))
    .orderBy(desc(chatSessions.createdAt))
    .limit(1);

  if (existing[0]) {
    if (existing[0].category !== category) {
      await db.update(chatSessions)
        .set({ category })
        .where(eq(chatSessions.id, existing[0].id));
    }
    return existing[0];
  }

  const [session] = await db.insert(chatSessions).values({
    id: `chat_session_${Math.random().toString(36).substring(2, 10)}`,
    userId,
    category,
    status: "open",
    createdAt: new Date(),
  }).returning();

  return session;
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    const sessionRecords = await db.select()
      .from(chatSessions)
      .where(and(eq(chatSessions.userId, userId), eq(chatSessions.status, "open")))
      .orderBy(desc(chatSessions.createdAt))
      .limit(1);

    if (sessionRecords.length === 0) {
      return NextResponse.json({ messages: [], session: null, unreadCount: 0 });
    }

    const session = sessionRecords[0];
    const messages = await db.select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, session.id))
      .orderBy(chatMessages.createdAt);

    const unreadCount = messages.filter((message) => message.senderType === "admin" && !message.isRead).length;
    await db.update(chatMessages)
      .set({ isRead: true })
      .where(and(eq(chatMessages.sessionId, session.id), eq(chatMessages.senderType, "admin"), eq(chatMessages.isRead, false)));

    return NextResponse.json({ messages, session, unreadCount });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, message, category = "general", action = "message", messageType = "text" } = body;

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const userName = userRecords.length > 0 ? userRecords[0].username : "Trader";
    const session = await getOrCreateSession(userId, category);

    if (action === "initialize") {
      const existingAutoReplies = await db.select()
        .from(chatMessages)
        .where(and(eq(chatMessages.sessionId, session.id), eq(chatMessages.messageType, "auto")));

      const shouldSendAutoReply = existingAutoReplies.length === 0 || session.category !== category;
      if (shouldSendAutoReply) {
        let botReply = "";
        const lower = (message || "").toLowerCase();

        if (category === "deposit" || lower.includes("deposit") || lower.includes("fund") || lower.includes("recharge")) {
          botReply = `Hello ${userName}! 👋 NexosForex support is ready for your OTC deposit request. Share your preferred network and amount and we will help you with the correct wallet or escrow instructions.`;
        } else if (lower.includes("kyc") || lower.includes("verify") || lower.includes("document")) {
          botReply = `Hi ${userName}, our compliance desk is ready to review your KYC request. We can help confirm document status and next steps.`;
        } else if (lower.includes("withdraw") || lower.includes("payout")) {
          botReply = `Withdrawals are being monitored closely. Share your request details and we will help verify the status and next actions.`;
        } else {
          botReply = `Thank you for contacting NexosForex support. A support agent is ready to help with your trading, deposit, withdrawal, or account question.`;
        }

        const [autoReply] = await db.insert(chatMessages).values({
          id: `msg_auto_${Math.random().toString(36).substring(2, 10)}`,
          sessionId: session.id,
          senderId: "support-system",
          senderType: "admin",
          message: botReply,
          messageType: "auto",
          isRead: false,
        }).returning();

        return NextResponse.json({ autoReply, session });
      }

      return NextResponse.json({ autoReply: null, session });
    }

    if (!message) {
      return NextResponse.json({ error: "Message content is required" }, { status: 400 });
    }

    const normalizedMessageType = messageType === "wallet_address" ? "wallet_address" : "text";
    const [userMsg] = await db.insert(chatMessages).values({
      id: `msg_u_${Math.random().toString(36).substring(2, 10)}`,
      sessionId: session.id,
      senderId: userId,
      senderType: "user",
      message,
      messageType: normalizedMessageType,
      isRead: false,
    }).returning();

    return NextResponse.json({ userMessage: userMsg, session });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
