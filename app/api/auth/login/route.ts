import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { phoneVariants } from "@/lib/utils/phone";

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
          // "9876543210", "+91 98765 43210" sab chalega
          ...phoneVariants(String(identifier)).map((phone) => ({ phone })),
          { email: { equals: String(identifier).trim(), mode: "insensitive" as const } },
        ],
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Phone number ya password galat hai" },
        { status: 401 }
      );
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);

    if (!validPassword) {
      return NextResponse.json(
        { success: false, message: "Phone number ya password galat hai" },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        phone: user.phone,
        email: user.email,
        name: user.name,
      },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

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

    res.cookies.set("kaamsetu_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Login failed" },
      { status: 500 }
    );
  }
}