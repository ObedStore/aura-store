import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Prefer Prisma Accelerate on Vercel (set `ACCELERATE_URL`), otherwise fall back
// to a direct Postgres adapter using `DATABASE_URL` so the app works on other hosts.
const accelerateUrl =
  process.env.ACCELERATE_URL || process.env.PRISMA_ACCELERATE_URL || process.env.VERCEL_ACCELERATE_URL;

let client: PrismaClient;
if (accelerateUrl) {
  client = globalForPrisma.prisma ?? new PrismaClient({ accelerateUrl });
} else {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  client = globalForPrisma.prisma ?? new PrismaClient({ adapter });
}

export const prisma = client;

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

