import { randomInt } from "crypto";
import { prisma } from "@/lib/prisma";

export const OWNER_APPLICATION_STATUSES = ["SHORTLISTED", "REJECTED", "ACCEPTED"] as const;
export type OwnerApplicationStatus = (typeof OWNER_APPLICATION_STATUSES)[number];

type Result =
  | { ok: true; data: unknown }
  | { ok: false; message: string; status: number };

// Application accept/reject/shortlist karne ka EK hi tareeka.
// Pehle yahi kaam 3 alag routes me 3 alag tareeke se hota tha, aur unme se
// 2 routes bina login ke koi bhi chala sakta tha.
export async function updateApplicationStatus(params: {
  ownerId: string;
  applicationId: string;
  status: unknown;
  jobId?: string;
}): Promise<Result> {
  const { ownerId, applicationId, jobId } = params;

  if (!OWNER_APPLICATION_STATUSES.includes(params.status as OwnerApplicationStatus)) {
    return { ok: false, message: "Invalid status", status: 400 };
  }
  const status = params.status as OwnerApplicationStatus;

  const application = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
    include: { job: true },
  });

  if (!application || (jobId && application.jobId !== jobId)) {
    return { ok: false, message: "Application not found", status: 404 };
  }

  // Sirf usi job ka owner apni applications badal sakta hai
  if (application.job.ownerId !== ownerId) {
    return { ok: false, message: "Forbidden", status: 403 };
  }

  if (status === "ACCEPTED" && application.status !== "ACCEPTED") {
    // Limit update se PEHLE check karein (pehle update ke baad check hota tha)
    const acceptedCount = await prisma.jobApplication.count({
      where: { jobId: application.jobId, status: "ACCEPTED" },
    });
    if (acceptedCount >= application.job.workersRequired) {
      return { ok: false, message: "Worker limit reached", status: 400 };
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    const app = await tx.jobApplication.update({
      where: { id: applicationId },
      data: { status },
      include: { job: true, worker: { select: { id: true, name: true, phone: true } } },
    });

    if (status === "ACCEPTED") {
      const existingBooking = await tx.booking.findUnique({
        where: { applicationId: app.id },
      });

      if (!existingBooking) {
        await tx.booking.create({
          data: {
            applicationId: app.id,
            jobId: app.jobId,
            ownerId: app.job.ownerId,
            workerId: app.workerId,
            status: "CONFIRMED",
            // 6 digit, crypto se: Math.random() wala 4 digit OTP aasani se guess ho jaata
            otp: randomInt(100000, 1000000).toString(),
            otpVerified: false,
          },
        });
      }
    }

    if (status !== "SHORTLISTED") {
      await tx.notification.create({
        data: {
          userId: app.workerId,
          type: status === "ACCEPTED" ? "APPLICATION_ACCEPTED" : "APPLICATION_REJECTED",
          // English me save; notifications page title ko user ki bhasha me dikhata hai
          title: status === "ACCEPTED" ? "You have been selected!" : "Application update",
          body:
            status === "ACCEPTED"
              ? `You have been selected for "${app.job.title}". Check My Bookings.`
              : `Your application for "${app.job.title}" was not selected.`,
        },
      });
    }

    return app;
  });

  return { ok: true, data: updated };
}
