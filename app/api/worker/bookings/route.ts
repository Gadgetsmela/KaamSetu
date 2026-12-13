import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/getUser";

export async function GET() {
  try {
    const session = await getUser();

    if (!session || session.role !== "WORKER") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const bookings = await prisma.booking.findMany({
      where: { workerId: session.userId },
      include: {
        job: true,
        application: true,
        owner: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // OTP worker ko nahi bheja jaata: wo owner se milta hai (verify-otp dekhein)
    const safeBookings = bookings.map(({ otp: _otp, ...rest }) => rest);

    return NextResponse.json({ success: true, data: safeBookings });
  } catch (error) {
    console.error("WORKER BOOKINGS ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
