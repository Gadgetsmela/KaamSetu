import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";

export async function PATCH(req: NextRequest) {
  try {
    const token = req.cookies.get("kaamsetu_token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };

    const body = await req.json();

    const user = await prisma.user.update({
      where: { id: decoded.userId },
      data: {
        languagePreference: body.languagePreference || "en",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Language updated",
      data: user.languagePreference,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Language update failed" },
      { status: 500 }
    );
  }
}