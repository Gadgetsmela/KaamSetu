import { NextRequest } from "next/server";
import { ApplicationStatus } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ jobId: string }> }
) {
  const session = await getSessionFromRequest(req);
  if (!session) return fail("Please login as worker first", 401);
  if (session.role !== "WORKER") return fail("Only worker can apply for jobs", 403);

  try {
    const { jobId } = await context.params;

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) return fail("Job not found", 404);
    if (job.status === "COMPLETED" || job.status === "CANCELLED") {
      return fail("Ye job ab band ho chuki hai", 400);
    }

    const existing = await prisma.jobApplication.findUnique({
      where: { jobId_workerId: { jobId, workerId: session.userId } },
    });

    // Accept ho chuki application ko dobara apply karke APPLIED nahi banne dena
    if (existing && existing.status !== "WITHDRAWN" && existing.status !== "CANCELLED") {
      return fail("Aap is job par pehle hi apply kar chuke hain", 409);
    }

    const application = existing
      ? await prisma.jobApplication.update({
          where: { id: existing.id },
          data: { status: ApplicationStatus.APPLIED },
        })
      : await prisma.jobApplication.create({
          data: { jobId, workerId: session.userId, status: ApplicationStatus.APPLIED },
        });

    return ok(application, 201);
  } catch (error) {
    console.error("APPLY JOB ERROR:", error);
    return fail("Apply failed. Thodi der baad try karein.", 500);
  }
}
