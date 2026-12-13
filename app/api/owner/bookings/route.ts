import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/getUser";

export async function GET() {
  try {
    const session = await getUser();

    if (!session || session.role !== "OWNER") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const bookings = await prisma.booking.findMany({
      where: {
        ownerId: session.userId,
      },
      include: {
        job: true,
        // `worker: true` poora User bhejta tha, password hash samet
        worker: {
          select: {
            id: true,
            name: true,
            phone: true,
            profileImage: true,
            workerProfile: { select: { verificationStatus: true } },
          },
        },
        application: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    console.error("OWNER BOOKINGS ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}