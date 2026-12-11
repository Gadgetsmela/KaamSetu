import { NextResponse } from "next/server";

// Login (app/api/auth/login) yahi naam ki cookie set karta hai
const SESSION_COOKIE = "kaamsetu_token";

function clearSession(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}

// Navbar ka Logout button POST bhejta hai
export async function POST() {
  return clearSession(
    NextResponse.json({ success: true, message: "Logged out" })
  );
}

// GET handler jaan-boojh kar nahi hai: Next.js <Link> prefetch GET bhejta hai,
// jisse user apne aap logout ho jata. Logout hamesha POST (button) se karein.
