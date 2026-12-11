import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kaamsetu_token")?.value;

    if (!token) {
      return NextResponse.json({
        success: false,
        message: "No token",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
      role: "OWNER" | "WORKER" | "ADMIN";
      name?: string;
      phone?: string;
    };

    return NextResponse.json({
      success: true,
      data: {
        id: decoded.userId,
        name: decoded.name || "User",
        phone: decoded.phone || "",
        role: decoded.role,
      },
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Unauthorized",
    });
  }
}