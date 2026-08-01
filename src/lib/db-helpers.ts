import { db } from "@/db";
import { loginHistory } from "@/db/schema";
import { sql } from "drizzle-orm";

export async function ensureProfileColumns() {
  await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone text`);
  await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS country text`);
  await db.execute(sql`CREATE TABLE IF NOT EXISTS login_history (
    id text PRIMARY KEY,
    user_id text NOT NULL,
    login_type text NOT NULL DEFAULT 'email',
    ip_address text DEFAULT '',
    user_agent text DEFAULT '',
    created_at timestamp DEFAULT now() NOT NULL
  )`);
}

export async function recordLoginHistory(userId: string, loginType = "email", extra?: { ipAddress?: string; userAgent?: string }) {
  await ensureProfileColumns();
  await db.insert(loginHistory).values({
    id: `lh_${Math.random().toString(36).substring(2, 10)}`,
    userId,
    loginType,
    ipAddress: extra?.ipAddress || "",
    userAgent: extra?.userAgent || "",
  });
}
