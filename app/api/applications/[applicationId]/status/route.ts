import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";
import { updateApplicationStatus } from "@/lib/applications";

export async function GET(request: NextRequest, { params }: { params: Promise<{ applicationId: string }> }) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Unauthorized", 401);

  const { applicationId } = await params;
  const application = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
    include: { job: true }
  });

  if (!application) return fail("Not found", 404);

  // Sirf wahi worker, us job ka owner, ya admin dekh sake.
  // Pehle koi bhi owner kisi bhi application ko dekh sakta tha.
  const isWorker = application.workerId === session.userId;
  const isJobOwner = application.job.ownerId === session.userId;
  if (!isWorker && !isJobOwner && session.role !== "ADMIN") return fail("Forbidden", 403);

  return ok(application);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ applicationId: string }> }
) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Unauthorized", 401);
  if (session.role !== "OWNER") return fail("Only owner can update application status", 403);

  const { applicationId } = await params;

  let body: { status?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body");
  }

  const result = await updateApplicationStatus({
    ownerId: session.userId,
    applicationId,
    status: body.status,
  });

  if (!result.ok) return fail(result.message, result.status);
  return ok(result.data);
}
