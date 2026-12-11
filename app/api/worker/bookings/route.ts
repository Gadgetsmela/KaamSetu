import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return fail("Please login again", 401);
  if (session.role !== "WORKER") return fail("Sirf worker apni bookings dekh sakta hai", 403);

  try {
    const bookings = await prisma.booking.findMany({
      where: { workerId: session.userId },
      include: { job: true, application: true },
      orderBy: { createdAt: "desc" },
    });

    return ok(bookings);
  } catch (error) {
    console.error("WORKER BOOKINGS ERROR:", error);
    return fail("Server error", 500);
  }
}
