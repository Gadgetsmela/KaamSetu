import { NextRequest } from "next/server";
import { randomInt } from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

// Kaun kya kar sakta hai:
// - kaam OTP se shuru hota hai (verify-otp route), yahan se nahi
// - sirf owner booking ko COMPLETED mark kare (worker khud ko paid/complete na kar sake)
// - dono cancel kar sakte hain, jab tak kaam complete na ho
const OWNER_STATUSES = ["COMPLETED", "CANCELLED"] as const;
const WORKER_STATUSES = ["CANCELLED"] as const;

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ bookingId: string }> }) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Unauthorized", 401);

  const { bookingId } = await params;

  let body: { status?: unknown; progressNote?: unknown; newOtp?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body");
  }

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return fail("Not found", 404);

  const isOwner = booking.ownerId === session.userId;
  const isWorker = booking.workerId === session.userId;
  if (!isOwner && !isWorker) return fail("Forbidden", 403);

  const note = typeof body.progressNote === "string" ? body.progressNote.slice(0, 1000) : undefined;
  const status = body.status as string | undefined;

  if (status !== undefined) {
    const allowed: readonly string[] = isOwner ? OWNER_STATUSES : WORKER_STATUSES;
    if (!allowed.includes(status)) return fail("You cannot set this status", 403);
    if (booking.status === "COMPLETED" || booking.status === "CANCELLED") {
      return fail("This booking is already closed");
    }
    if (status === "COMPLETED" && booking.status !== "IN_PROGRESS") {
      return fail("Work can be completed only after it has started (OTP verified)");
    }
  }

  // Schema me `progressNote` naam ka field nahi hai; note owner/worker ke
  // apne field me jaata hai.
  const data: Prisma.BookingUpdateInput = {};
  if (note !== undefined) {
    if (isOwner) data.ownerNote = note;
    else data.workerNote = note;
  }
  if (status === "COMPLETED") {
    data.status = "COMPLETED";
    data.completedAt = new Date();
  }
  if (status === "CANCELLED") {
    data.status = "CANCELLED";
    data.cancelledAt = new Date();
  }

  // Owner naya OTP bana sakta hai (jaise worker ne 5 baar galat OTP daala),
  // jab tak kaam shuru nahi hua
  if (body.newOtp === true) {
    if (!isOwner) return fail("Only the owner can create a new OTP", 403);
    if (booking.status !== "CONFIRMED" || booking.otpVerified) {
      return fail("A new OTP can be made only before work starts");
    }
    data.otp = randomInt(100000, 1000000).toString();
    data.otpAttempts = 0;
  }

  const updated = await prisma.booking.update({ where: { id: bookingId }, data });

  return ok(updated);
}
