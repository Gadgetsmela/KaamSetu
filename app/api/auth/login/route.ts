import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { SESSION_COOKIE, sessionCookieOptions, signToken } from "@/lib/auth/jwt";
import { BLOCKED_MESSAGE } from "@/lib/auth/activeUser";
import { phoneCandidates } from "@/lib/auth/phone";
import {
  DEFAULT_LANG,
  LANG_COOKIE,
  LANG_COOKIE_MAX_AGE,
  isSupportedLang,
} from "@/lib/i18n/languages";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const identifier = body.identifier || body.phone || body.email;
    const password = body.password;

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, message: "Phone/email and password required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        // 7602919614, +917602919614, 917602919614: sab ek hi number maane jaate hain
        OR: [
          { phone: { in: phoneCandidates(String(identifier)) } },
          { email: String(identifier).trim() },
        ],
      },
    });

    // "User not found" aur "galat password" dono ka ek hi jawab, taaki koi
    // ye pata na laga sake ki kaunsa phone number registered hai.
    const validPassword =
      !!user && !!user.passwordHash && (await bcrypt.compare(password, user.passwordHash));

    if (!user || !validPassword) {
      return NextResponse.json(
        { success: false, message: "Wrong phone/email or password" },
        { status: 401 }
      );
    }

    // Block kiya hua account login nahi kar sakta
    if (!user.isActive) {
      return NextResponse.json({ success: false, message: BLOCKED_MESSAGE }, { status: 403 });
    }

    const token = await signToken({
      userId: user.id,
      role: user.role,
      name: user.name,
    });

    const res = NextResponse.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        role: user.role,
        phone: user.phone,
        email: user.email,
      },
    });

    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);

    // User ne pehle koi language chuni thi to naye device par bhi wahi
    // ("en" default hai, isliye use location wali detection par chhod dete hain)
    if (isSupportedLang(user.languagePreference) && user.languagePreference !== DEFAULT_LANG) {
      res.cookies.set(LANG_COOKIE, user.languagePreference, {
        path: "/",
        maxAge: LANG_COOKIE_MAX_AGE,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
    }

    return res;
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Login failed" },
      { status: 500 }
    );
  }
}
