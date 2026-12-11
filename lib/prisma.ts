import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Ek hi PrismaClient poore app mein (dev mein hot-reload par naye connections na banein)
const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // "query" log har SQL terminal mein chhaapta tha; ab sirf errors/warnings
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export { prisma };
export default prisma;
