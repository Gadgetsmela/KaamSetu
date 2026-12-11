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
        worker: { select: { id: true, name: true, phone: true, profileImage: true } },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found" },
        { status: 404 }
      );
    }

    const isWorker = booking.workerId === user.userId;
    const isOwner = booking.job.ownerId === user.userId;

    if (!isWorker && !isOwner) {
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

    if (!booking.otp || booking.otp !== otpCode) {
      return NextResponse.json(
        { success: false, message: "Invalid OTP" },
        { status: 400 }
      );
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        otpVerified: true,
        otpVerifiedAt: new Date(),
        startedAt: new Date(),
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