import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return fail("Please login again", 401);
  if (session.role !== "OWNER") return fail("Sirf owner applications dekh sakta hai", 403);

  try {
    // Sirf isi owner ki jobs ki applications, database mein hi filter karke
    const applications = await prisma.jobApplication.findMany({
      where: { job: { ownerId: session.userId } },
      include: {
        worker: { select: { id: true, name: true, phone: true, profileImage: true } },
        job: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return ok(applications);
  } catch (error) {
    console.error("OWNER APPLICATIONS ERROR:", error);
    return fail("Server error", 500);
  }
}
