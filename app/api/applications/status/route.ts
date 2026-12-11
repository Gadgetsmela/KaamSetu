import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { applicationId, status } = body;

    if (!applicationId || !status) {
      return NextResponse.json(
        { success: false, message: "Missing data" },
        { status: 400 }
      );
    }

    const application = await prisma.jobApplication.update({
      where: { id: applicationId },
      data: { status },
      include: {
        worker: true,
        job: true,
      },
    });

    if (status === "ACCEPTED") {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      await prisma.booking.upsert({
        where: {
          applicationId: application.id,
        },
        update: {
        status: "CONFIRMED",
        otp,
        otpVerified: false,
       },
        create: {
  applicationId: application.id,
  jobId: application.jobId,
  workerId: application.workerId,
  ownerId: application.job.ownerId,
  status: "CONFIRMED",
  otp,
  otpVerified: false,
}
      });
    }

    await prisma.notification.create({
      data: {
        userId: application.workerId,
        type:
          status === "ACCEPTED"
            ? "APPLICATION_ACCEPTED"
            : "APPLICATION_REJECTED",
        title: "Application Update",
        body:
          status === "ACCEPTED"
            ? `You are selected for job: ${application.job.title}. Booking OTP generated.`
            : `Your application was rejected for job: ${application.job.title}`,
        isRead: false,
      },
    });

    return NextResponse.json({
      success: true,
      application,
    });
  } catch (error) {
    console.error("STATUS ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}