import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

export async function GET(request: NextRequest, { params }: { params: Promise<{ applicationId: string }> }) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Unauthorized", 401);

  const { applicationId } = await params;
  const application = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
    include: { job: true }
  });

  if (!application) return fail("Not found", 404);
  const isWorker = application.workerId === session.userId;
  const isOwner = application.job.ownerId === session.userId;
  if (!isWorker && !isOwner && session.role !== "ADMIN") return fail("Forbidden", 403);
  return ok(application);
}
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ applicationId: string }> }
) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Unauthorized", 401);

  if (session.role !== "OWNER") {
    return fail("Only owner can update application status", 403);
  }

  const { applicationId } = await params;
  const body = await request.json();

  const status = body.status;

  if (!["SHORTLISTED", "ACCEPTED", "REJECTED"].includes(status)) {
    return fail("Invalid status", 400);
  }

  const application = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
    include: { job: true },
  });

  if (!application) return fail("Application not found", 404);

  if (application.job.ownerId !== session.userId) {
    return fail("Forbidden", 403);
  }

  const updated = await prisma.jobApplication.update({
    where: { id: applicationId },
    data: { status },
  });

  return ok(updated);
}