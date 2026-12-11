import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return fail("Please login again", 401);
  if (session.role !== "WORKER") return fail("Sirf worker apni applications dekh sakta hai", 403);

  try {
    const applications = await prisma.jobApplication.findMany({
      where: { workerId: session.userId },
      include: { job: true },
      orderBy: { createdAt: "desc" },
    });

    return ok(applications);
  } catch (error) {
    console.error("WORKER APPLICATIONS ERROR:", error);
    return fail("Server error", 500);
  }
}
