import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobId, workerId, coverMessage, proposedWage } = body;

    if (!jobId || !workerId) {
      return NextResponse.json(
        { success: false, message: "Job ID और Worker ID जरूरी है" },
        { status: 400 }
      );
    }

    const existingApplication = await prisma.jobApplication.findFirst({
      where: { jobId, workerId },
    });

    if (existingApplication && existingApplication.status !== "REJECTED") {
      return NextResponse.json(
        { success: false, message: "आप पहले ही apply कर चुके हैं" },
        { status: 409 }
      );
    }

    let application;

    if (existingApplication && existingApplication.status === "REJECTED") {
      application = await prisma.jobApplication.update({
        where: { id: existingApplication.id },
        data: { status: "APPLIED" },
      });
    } else {
      application = await prisma.jobApplication.create({
        data: {
          jobId,
          workerId,
          coverMessage: coverMessage || "I am interested in this job",
          proposedWage: proposedWage || null,
          status: "APPLIED"
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Application submitted successfully",
      data: application,
    });
  } catch (error) {
    console.error("Apply error:", error);
    return NextResponse.json(
      { success: false, message: "Apply करने में error आया" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobId, workerId } = body;

    if (!jobId || !workerId) {
      return NextResponse.json(
        { success: false, message: "Job ID और Worker ID जरूरी है" },
        { status: 400 }
      );
    }

    const application = await prisma.jobApplication.updateMany({
      where: { jobId, workerId },
      data: { status: "REJECTED" },
    });

    return NextResponse.json({
      success: true,
      message: "Application cancelled successfully",
      data: application,
    });
  } catch (error) {
    console.error("Cancel application error:", error);
    return NextResponse.json(
      { success: false, message: "Cancel करने में error आया" },
      { status: 500 }
    );
  }
}
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const jobId = searchParams.get("jobId");
  const workerId = searchParams.get("workerId");

  if (!jobId || !workerId) {
    return NextResponse.json({ applied: false });
  }

  const application = await prisma.jobApplication.findFirst({
    where: {
      jobId,
      workerId,
      status: "APPLIED",
    },
  });

  return NextResponse.json({
    applied: !!application,
    data: application,
  });
}