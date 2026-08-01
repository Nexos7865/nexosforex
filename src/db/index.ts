import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaNextJsDrizzle?: NodePgDatabase;
};

// Lazily create the connection so that simply importing this module (e.g. during
// `next build` page-data collection) never throws when DATABASE_URL is absent.
// The connection is only established on the first actual query at runtime.
function getDb(): NodePgDatabase {
  if (globalForDb.__arenaNextJsDrizzle) {
    return globalForDb.__arenaNextJsDrizzle;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  const pool =
    globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__arenaNextJsPostgresqlPool = pool;
  }

  const drizzleDb = drizzle(pool);
  globalForDb.__arenaNextJsDrizzle = drizzleDb;
  return drizzleDb;
}

// Proxy that defers connection until the first property access (i.e. a query).
export const db = new Proxy({} as NodePgDatabase, {
  get(_target, prop, receiver) {
    const realDb = getDb();
    const value = Reflect.get(realDb as object, prop, receiver);
    return typeof value === "function" ? value.bind(realDb) : value;
  },
});
