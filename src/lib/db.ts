import { PrismaClient } from "@prisma/client";

// Next.js hot-reloads modules in dev; without this the process accumulates
// one Postgres pool per reload until the database refuses new connections.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/**
 * Mongo ids are ObjectIds. Handing Prisma a string that isn't one throws
 * instead of returning null, so a mistyped URL would 500 rather than 404 —
 * check before every lookup that takes an id from the request.
 */
export function isObjectId(value: string): boolean {
  return /^[a-f\d]{24}$/i.test(value);
}
