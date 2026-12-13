import { cookies } from "next/headers";
import { SESSION_COOKIE, verifyToken } from "./auth/jwt";
import { confirmActiveSession } from "./auth/activeUser";

export type LoggedInUser = {
  userId: string;
  role: "WORKER" | "OWNER" | "ADMIN";
  name?: string;
};

// Login token sirf ek jagah verify hota hai (lib/auth/jwt.ts), taaki
// har route alag tareeke se token na padhe.
export async function getUser(): Promise<LoggedInUser | null> {
  try {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const decoded = await confirmActiveSession(await verifyToken(token));
    if (!decoded) return null;

    return { userId: decoded.userId, role: decoded.role, name: decoded.name };
  } catch {
    return null;
  }
}
