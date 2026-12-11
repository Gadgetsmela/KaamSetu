import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import jwt from "jsonwebtoken";
import { ApplicationStatus } from "@prisma/client";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await context.params;

    const token = req.cookies.get("kaamsetu_token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Please login as worker first" },
        { status: 401 }
      );
    }

    let decoded: { id: string; role: string };

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "dev-secret"
      ) as { id: string; role: string };
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid login token. Please login again." },
        { status: 401 }
      );
    }

    if (!decoded.id) {
      return NextResponse.json(
        { success: false, message: "Invalid user session. Please login again." },
        { status: 401 }
      );
    }

    if (decoded.role !== "WORKER") {
      return NextResponse.json(
        { success: false, message: "Only worker can apply for jobs" },
        { status: 403 }
      );
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    const application = await prisma.jobApplication.upsert({
      where: {
        jobId_workerId: {
          jobId,
          workerId: decoded.id,
        },
      },
      update: {
        status: ApplicationStatus.APPLIED,
      },
      create: {
        jobId,
        workerId: decoded.id,
        status: ApplicationStatus.APPLIED,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Applied successfully ✅",
      data: application,
    });
  } catch (error) {
    console.error("APPLY JOB ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Apply failed. Check terminal error." },
      { status: 500 }
    );
  }
}