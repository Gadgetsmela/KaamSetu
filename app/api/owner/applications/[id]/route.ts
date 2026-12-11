import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await req.json();
    const { id } = await params;

    // application update
    const application = await prisma.jobApplication.update({
      where: { id },

      data: {
        status: body.status,
      },

      include: {
        job: true,
        worker: true,
      },
    });

    const acceptedCount = await prisma.jobApplication.count({
  where: {
    jobId: application.jobId,
    status: "ACCEPTED",
  },
});

if (
  body.status === "ACCEPTED" &&
  acceptedCount >= application.job.workersNeeded
) {
  return Response.json(
    {
      success: false,
      message: "Worker limit reached",
    },
    { status: 400 }
  );
}
    // ACCEPTED => create booking
    if (body.status === "ACCEPTED") {
      const existingBooking = await prisma.booking.findFirst({
        where: {
          applicationId: application.id,
        },
      });

      if (!existingBooking) {
        await prisma.booking.create({
          data: {
            jobId: application.jobId,
            applicationId: application.id,
            workerId: application.workerId,
            ownerId: application.job.ownerId,
            status: "CONFIRMED",
            otpCode: Math.floor(1000 + Math.random() * 9000).toString(),
            otpVerified: false,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: application,
    });

  } catch (error) {
    console.error("APPLICATION PATCH ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Server error",
      },
      { status: 500 }
    );
  }
}