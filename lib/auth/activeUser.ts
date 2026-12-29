import { prisma } from "@/lib/prisma";
import type { SessionPayload } from "./jwt";

// Login token 7 din chalta hai. Isliye har request par database se dekhte hain
// ki account abhi bhi chalu hai (block to nahi hua) aur role kya hai.
// Block hua user turant bahar ho jaata hai, aur role badalne par naya role lagta hai.
export async function confirmActiveSession(
  payload: SessionPayload | null | undefined
): Promise<SessionPayload | null> {
  if (!payload?.userId) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { isActive: true, role: true, name: true },
  });
  if (!user || !user.isActive) return null;
  return { userId: payload.userId, role: user.role, name: user.name };
}

export const BLOCKED_MESSAGE =
  "This account has been blocked. Please contact KaamSetu support.";
