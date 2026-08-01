import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { chatMessages, chatSessions, users } from "@/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";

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
  const userId = req.nextUrl.searchParams.get("userId");

  try {
    if (userId) {
      const sessionRecords = await db.select()
        .from(chatSessions)
        .where(and(eq(chatSessions.userId, userId), eq(chatSessions.status, "open")))
        .orderBy(desc(chatSessions.createdAt))
        .limit(1);

      if (sessionRecords.length === 0) {
        return NextResponse.json({ messages: [], session: null });
      }

      const session = sessionRecords[0];
      const messages = await db.select()
        .from(chatMessages)
        .where(eq(chatMessages.sessionId, session.id))
        .orderBy(chatMessages.createdAt);

      await db.update(chatMessages)
        .set({ isRead: true })
        .where(and(eq(chatMessages.sessionId, session.id), eq(chatMessages.senderType, "user"), eq(chatMessages.isRead, false)));

      return NextResponse.json({ messages, session });
    }

    const sessions = await db.select().from(chatSessions).orderBy(desc(chatSessions.createdAt));

    const enriched = await Promise.all(sessions.map(async (session) => {
      const latestMessage = await db.select()
        .from(chatMessages)
        .where(eq(chatMessages.sessionId, session.id))
        .orderBy(desc(chatMessages.createdAt))
        .limit(1);

      const unreadCountResult = await db.select({ unreadCount: sql<number>`count(*)` })
        .from(chatMessages)
        .where(and(eq(chatMessages.sessionId, session.id), eq(chatMessages.senderType, "user"), eq(chatMessages.isRead, false)));

      const userRecords = await db.select({ username: users.username })
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);

      return {
        id: session.id,
        userId: session.userId,
        username: userRecords[0]?.username || "Trader",
        category: session.category || "general",
        status: session.status,
        lastMessage: latestMessage[0]?.message || "No messages yet",
        unreadCount: Number(unreadCountResult[0]?.unreadCount || 0),
        timestamp: latestMessage[0]?.createdAt?.toISOString() || session.createdAt.toISOString(),
      };
    }));

    return NextResponse.json({ sessions: enriched });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, message, category = "general", action, imageData, adminId = "admin", messageType = "text" } = body;

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    if (action === "resolve") {
      const session = await getOrCreateSession(userId, category);
      await db.update(chatSessions)
        .set({ status: "resolved", closedAt: new Date() })
        .where(eq(chatSessions.id, session.id));
      await db.insert(chatMessages).values({
        id: `msg_sys_${Math.random().toString(36).substring(2, 10)}`,
        sessionId: session.id,
        senderId: adminId,
        senderType: "system",
        message: "This chat session has been resolved by support.",
        messageType: "text",
        isRead: true,
      });
      return NextResponse.json({ success: true });
    }

    const session = await getOrCreateSession(userId, category);
    const normalizedMessageType = imageData ? "image" : messageType;
    const normalizedMessage = imageData ? "Shared image / QR code" : message;

    if (!normalizedMessage && normalizedMessageType !== "image") {
      return NextResponse.json({ error: "Message content is required" }, { status: 400 });
    }

    await db.insert(chatMessages).values({
      id: `msg_admin_${Math.random().toString(36).substring(2, 10)}`,
      sessionId: session.id,
      senderId: adminId,
      senderType: "admin",
      message: normalizedMessage,
      attachments: imageData || undefined,
      messageType: normalizedMessageType,
      isRead: false,
    });

    await db.update(chatMessages)
      .set({ isRead: true })
      .where(and(eq(chatMessages.sessionId, session.id), eq(chatMessages.senderType, "user"), eq(chatMessages.isRead, false)));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
