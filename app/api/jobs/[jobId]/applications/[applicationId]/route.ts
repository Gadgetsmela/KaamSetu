import { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";
import { updateApplicationStatus } from "@/lib/applications";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string; applicationId: string }> }
) {
  const session = await getSessionFromRequest(request);
  if (!session || session.role !== "OWNER") return fail("Only owners can update applications", 403);

  const { jobId, applicationId } = await params;

  let body: { status?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body");
  }

  const result = await updateApplicationStatus({
    ownerId: session.userId,
    applicationId,
    jobId,
    status: body.status,
  });

  if (!result.ok) return fail(result.message, result.status);
  return ok(result.data);
}
