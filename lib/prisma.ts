import { PrismaClient } from "@prisma/client";

// Poore app me sirf EK Prisma client. Do alag client banne se database
// connections double ho jaate the (pehle lib/db.ts aur lib/prisma.ts dono
// apna-apna client bana rahe the).
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Production me har SQL query log karna slow aur risky hai
    log: process.env.NODE_ENV === "production" ? ["error"] : ["query", "error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// Dono tarah ka import chalega:
//   import prisma from "@/lib/prisma"
//   import { prisma } from "@/lib/prisma"
export { prisma };
export default prisma;
