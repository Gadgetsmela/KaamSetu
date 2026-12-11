import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

const ALLOWED = ["IN_PROGRESS", "COMPLETED", "CANCELLED"] as const;
type NextStatus = (typeof ALLOWED)[number];

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ bookingId: string }> }) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Unauthorized", 401);

  let status: NextStatus;
  let note: string | undefined;
  try {
    const body = await request.json();
    if (!ALLOWED.includes(body?.status)) return fail("Invalid status");
    status = body.status;
    note = typeof body.progressNote === "string" ? body.progressNote.slice(0, 500) : undefined;
  } catch {
    return fail("Invalid request body");
  }

  const { bookingId } = await params;
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return fail("Not found", 404);

  const isOwner = session.role === "OWNER" && booking.ownerId === session.userId;
  const isWorker = session.role === "WORKER" && booking.workerId === session.userId;
  if (!isOwner && !isWorker) return fail("Forbidden", 403);

  if (booking.status === "COMPLETED" || booking.status === "CANCELLED") {
    return fail("Ye booking pehle hi band ho chuki hai");
  }
  // Kaam OTP se shuru hota hai (verify-otp); uske bina complete nahi
  if ((status === "IN_PROGRESS" || status === "COMPLETED") && !booking.otpVerified) {
    return fail("Pehle OTP verify karke kaam shuru karein");
  }
  // Kaam poora hua ya nahi, ye owner tay karega
  if (status === "COMPLETED" && !isOwner) {
    return fail("Sirf owner kaam complete mark kar sakta hai", 403);
  }

  const now = new Date();
  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status,
      ...(note !== undefined && (isOwner ? { ownerNote: note } : { workerNote: note })),
      ...(status === "COMPLETED" && { completedAt: now }),
      ...(status === "CANCELLED" && { cancelledAt: now }),
    },
  });

  if (status === "COMPLETED") {
    await prisma.notification.create({
      data: {
        userId: booking.workerId,
        type: "JOB_COMPLETED",
        title: "Kaam complete",
        body: "Owner ne booking complete mark kar di hai.",
      },
    });
  }

  return ok(updated);
}
