import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/getUser";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ bookingId: string }> }
) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { bookingId } = await context.params;
    const body = await req.json();

    const otpCode = String(body.otpCode || body.otp || "").trim();

    if (!bookingId) {
      return NextResponse.json(
        { success: false, message: "Booking ID is required" },
        { status: 400 }
      );
    }

    if (!otpCode) {
      return NextResponse.json(
        { success: false, message: "OTP code is required" },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        job: true,
        worker: { select: { id: true, name: true } },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found" },
        { status: 404 }
      );
    }

    // OTP owner ke paas hota hai; worker kaam par pahunch kar owner se OTP
    // leta hai aur yahan enter karta hai. Isliye sirf worker verify karega.
    // (Pehle worker ko OTP khud dikhta tha aur wo khud hi verify kar sakta tha.)
    const isWorker = booking.workerId === user.userId;

    if (!isWorker) {
      return NextResponse.json(
        { success: false, message: "You are not allowed to verify this OTP" },
        { status: 403 }
      );
    }

    if (booking.otpVerified) {
      return NextResponse.json(
        { success: false, message: "OTP already verified" },
        { status: 400 }
      );
    }

    if (booking.status === "COMPLETED" || booking.status === "CANCELLED") {
      return NextResponse.json(
        { success: false, message: "This booking cannot be started now" },
        { status: 400 }
      );
    }

    // Schema me field ka naam `otp` hai (pehle code `otpCode` padhta tha,
    // jo exist nahi karta, isliye OTP kabhi match hi nahi hota tha).
    if (!booking.otp || booking.otp !== otpCode) {
      return NextResponse.json(
        { success: false, message: "Invalid OTP" },
        { status: 400 }
      );
    }

    const now = new Date();
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        otpVerified: true,
        otpVerifiedAt: now,
        startedAt: now,
        status: "IN_PROGRESS",
      },
    });

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("VERIFY OTP ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}