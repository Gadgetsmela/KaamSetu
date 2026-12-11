import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Kaunsa folder kis role ka hai
const AREAS: { prefix: string; role: "WORKER" | "OWNER" | "ADMIN" }[] = [
  { prefix: "/worker", role: "WORKER" },
  { prefix: "/owner", role: "OWNER" },
  { prefix: "/admin", role: "ADMIN" },
];

const HOME: Record<string, string> = {
  WORKER: "/worker/dashboard",
  OWNER: "/owner/dashboard",
  ADMIN: "/admin/dashboard",
};

async function readRole(token: string | undefined): Promise<string | null> {
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null; // expire ya galat token
  }
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const area = AREAS.find((a) => pathname === a.prefix || pathname.startsWith(a.prefix + "/"));
  if (!area) return NextResponse.next();

  const token = req.cookies.get("kaamsetu_token")?.value;
  const role = await readRole(token);

  // Login nahi hai -> seedha login page, aur login ke baad wapas isi page par
  if (!role) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("role", area.role);
    url.searchParams.set("next", pathname + search);
    if (token) url.searchParams.set("expired", "1");
    const res = NextResponse.redirect(url);
    if (token) res.cookies.delete("kaamsetu_token"); // kharab token hata do
    return res;
  }

  // Galat role (jaise worker owner page khole) -> apne dashboard par
  if (role !== area.role) {
    const url = req.nextUrl.clone();
    url.pathname = HOME[role] ?? "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/worker/:path*", "/owner/:path*", "/admin/:path*"],
};
