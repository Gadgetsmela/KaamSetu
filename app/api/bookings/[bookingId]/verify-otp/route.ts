import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/getUser";
import { timingSafeEqual } from "crypto";

const MAX_OTP_ATTEMPTS = 5;

function sameCode(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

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
    // 6 ank ka OTP andaze se na toda ja sake: 5 galat koshish ke baad band.
    // Owner ko naya OTP banana hoga.
    if (booking.otpAttempts >= MAX_OTP_ATTEMPTS) {
      return NextResponse.json(
        { success: false, message: "Too many wrong OTP attempts. Ask the owner for a new OTP." },
        { status: 429 }
      );
    }

    if (!booking.otp || !sameCode(booking.otp, otpCode)) {
      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: { otpAttempts: { increment: 1 } },
        select: { otpAttempts: true },
      });
      const left = Math.max(0, MAX_OTP_ATTEMPTS - updated.otpAttempts);
      return NextResponse.json(
        {
          success: false,
          message:
            left > 0
              ? `Wrong OTP. ${left} attempt(s) left.`
              : "Too many wrong OTP attempts. Ask the owner for a new OTP.",
        },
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