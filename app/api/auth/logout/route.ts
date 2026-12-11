import { NextResponse } from "next/server";

function clearToken(res: NextResponse) {
  res.cookies.set("token", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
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
