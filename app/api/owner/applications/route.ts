import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const token = cookies().get("kaamsetu_token")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized"
        },
        { status: 401 }
      );
    }

    const decoded: any = jwt.verify(
      token,
      process.env.JWT_SECRET!
    );

    console.log("OWNER ID:", decoded.id);

    const applications = await prisma.jobApplication.findMany({
      include: {
        worker: true,
        job: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const filtered = applications.filter(
      (a: any) => a.job.ownerId === decoded.id
    );

    return NextResponse.json({
      success: true,
      data: filtered
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Server error"
      },
      { status: 500 }
    );
  }
}