import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus } from "@prisma/client";
import { getSessionFromRequest } from "@/lib/auth/session";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await context.params;

    // Pehle yahan `decoded.id` padha jaata tha, jabki login token me `userId`
    // hota hai. Isliye koi bhi worker job par apply nahi kar pa raha tha.
    const session = await getSessionFromRequest(req);

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please login as worker first" },
        { status: 401 }
      );
    }

    if (session.role !== "WORKER") {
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
          workerId: session.userId,
        },
      },
      update: {
        status: ApplicationStatus.APPLIED,
      },
      create: {
        jobId,
        workerId: session.userId,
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
      { success: false, message: "Apply failed. Thodi der baad try karein." },
      { status: 500 }
    );
  }
}
