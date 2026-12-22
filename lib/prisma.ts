import { PrismaClient } from "@prisma/client";
// Prisma v7 requires a driver adapter when using the 'client' engine type.
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL or DIRECT_URL is not set");
}

// Ensure Prisma reads the correct connection string from env at runtime
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = connectionString;
}

const isWorkers =
  typeof navigator !== "undefined" &&
  navigator.userAgent === "Cloudflare-Workers";

function createClient(
  max: number,
  log: ("error" | "warn")[],
  url: string = connectionString as string,
) {
  const pool = new Pool({
    connectionString: url,
    max,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 5000,
  });
  return new PrismaClient({ log, adapter: new PrismaPg(pool) });
}

// ---------------------------------------------------------------------------
// Cloudflare Workers: a TCP connection opened during one request cannot be
// reused by another request, which makes the later request "hang". So on
// Workers we build one small client per request and throw it away with it.
// ---------------------------------------------------------------------------
const perRequest = new WeakMap<object, PrismaClient>();

function getWorkersClient(): PrismaClient {
  const cfContext = (globalThis as Record<symbol, unknown>)[
    Symbol.for("__cloudflare-context__")
  ] as
    | { ctx?: object; env?: { HYPERDRIVE?: { connectionString?: string } } }
    | undefined;
  const key = cfContext?.ctx;

  // If a Hyperdrive binding named HYPERDRIVE exists, connect through it. It keeps
  // warm connections to the database near Neon, so each request skips the slow
  // TCP and TLS set-up. Without the binding we connect straight to DATABASE_URL
  // as before.
  const url = cfContext?.env?.HYPERDRIVE?.connectionString || connectionString;

  if (!key) return createClient(1, ["error"], url); // no request context: don't cache

  let client = perRequest.get(key);
  if (!client) {
    client = createClient(1, ["error"], url);
    perRequest.set(key, client);
  }
  return client;
}

// ---------------------------------------------------------------------------
// Vercel / local dev: keep the normal shared client.
// ---------------------------------------------------------------------------
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getNodeClient(): PrismaClient {
  if (!globalForPrisma.prisma) {
    const production = process.env.NODE_ENV === "production";
    globalForPrisma.prisma = createClient(
      production ? 10 : 5,
      production ? ["error"] : ["error", "warn"],
    );
  }
  return globalForPrisma.prisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = isWorkers ? getWorkersClient() : getNodeClient();
    const value = (client as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export default prisma;
