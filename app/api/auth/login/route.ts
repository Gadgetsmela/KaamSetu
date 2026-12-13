import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { SESSION_COOKIE, sessionCookieOptions, signToken } from "@/lib/auth/jwt";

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
        OR: [
          { phone: identifier },
          { phone: `+${identifier}` },
          { email: identifier },
        ],
      },
    });

    // "User not found" aur "galat password" dono ka ek hi jawab, taaki koi
    // ye pata na laga sake ki kaunsa phone number registered hai.
    const validPassword =
      !!user && !!user.passwordHash && (await bcrypt.compare(password, user.passwordHash));

    if (!user || !validPassword) {
      return NextResponse.json(
        { success: false, message: "Phone/email ya password galat hai" },
        { status: 401 }
      );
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

    return res;
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Login failed" },
      { status: 500 }
    );
  }
}
