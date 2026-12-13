import { NextResponse } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/jwt";

// Pehle "token" naam ki cookie clear hoti thi, jabki login "kaamsetu_token"
// set karta hai, isliye logout ke baad bhi user logged-in rehta tha.
function clearToken(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return res;
}

// Navbar ka Logout button POST bhejta hai
export async function POST() {
  return clearToken(
    NextResponse.json({
      success: true,
      message: "Logged out",
    })
  );
}

// URL bar mein /api/auth/logout kholne par bhi logout ho jaye
export async function GET(req: Request) {
  return clearToken(NextResponse.redirect(new URL("/login", req.url)));
}
