import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const notification = await prisma.notification.create({
    data: {
      userId: body.userId,
      type: "APPLICATION_ACCEPTED",
      title: body.title,
      body: body.message,
      isRead: false,
    },
  });

  return NextResponse.json({ success: true, notification });
}