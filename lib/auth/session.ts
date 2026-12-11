import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { verifyToken } from "./jwt";

export async function getSessionFromRequest(request: NextRequest) {
  const token = request.cookies.get("kaamsetu_token")?.value;
  if (!token) return null;
  try {
    return await verifyToken(token);
  } catch {
    return null;
  }
}

export async function getSessionFromCookies() {
  const token = (await cookies()).get("kaamsetu_token")?.value;
  if (!token) return null;
  try {
    return await verifyToken(token);
  } catch {
    return null;
  }
}

/**
 * Server pages ke liye: login + sahi role zaroori.
 * Login nahi hai to login page, galat role hai to home page par bhej deta hai.
 */
export async function requireRole(role: "OWNER" | "WORKER" | "ADMIN") {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect(
      role === "OWNER" ? "/login?role=OWNER" : role === "WORKER" ? "/login?role=WORKER" : "/login?role=ADMIN"
    );
  }
  // Galat role wala apne hi dashboard par jaye
  if (session.role !== role) {
    redirect(session.role === "OWNER" ? "/owner/dashboard" : session.role === "WORKER" ? "/worker/dashboard" : "/admin/dashboard");
  }
  return session;
}
