import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, sessionCookieOptions, signToken } from "@/lib/auth/jwt";
import { BLOCKED_MESSAGE } from "@/lib/auth/activeUser";

function fail(message: string, status = 400) {
  // Google ka raw response user ko nahi dikhate (usme tokens ho sakte hain)
  return NextResponse.json({ success: false, message }, { status });
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get("google_oauth_state")?.value;

  if (!code) return fail("Google code missing");
  if (!state || !savedState || state !== savedState) {
    return fail("Login request expired. Please try again.");
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: process.env.GOOGLE_REDIRECT_URI || "",
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      console.error("GOOGLE TOKEN ERROR:", tokenData.error);
      return fail("Google login failed", 500);
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const googleUser = await userRes.json();

    // Sirf Google-verified email par hi account jodte hain
    if (!googleUser.email || googleUser.verified_email !== true) {
      return fail("Your Google account email is not verified", 400);
    }

    let user = await prisma.user.findUnique({ where: { email: googleUser.email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: googleUser.name || "Google User",
          email: googleUser.email,
          googleId: googleUser.id,
          profileImage: googleUser.picture,
          passwordHash: "",
          phone: `google_${googleUser.id}`,
          role: "WORKER",
        },
      });
    }

    if (!user.isActive) {
      return fail(BLOCKED_MESSAGE, 403);
    }

    const token = await signToken({
      userId: user.id,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.redirect(new URL("/role-select", req.url));
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
    response.cookies.set("google_oauth_state", "", { path: "/api/auth/google", maxAge: 0 });

    return response;
  } catch (error) {
    console.error("GOOGLE LOGIN ERROR:", error);
    return fail("Google login failed", 500);
  }
}
