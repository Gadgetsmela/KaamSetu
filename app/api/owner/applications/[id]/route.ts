import { randomInt } from "crypto";
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

const ALLOWED = ["ACCEPTED", "REJECTED", "SHORTLISTED"] as const;
type OwnerAction = (typeof ALLOWED)[number];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromRequest(req);
  if (!session) return fail("Please login again", 401);
  if (session.role !== "OWNER") return fail("Sirf owner application update kar sakta hai", 403);

  let status: OwnerAction;
  try {
    const body = await req.json();
    if (!ALLOWED.includes(body?.status)) return fail("Invalid status");
    status = body.status;
  } catch {
    return fail("Invalid request body");
  }

  try {
    const { id } = await params;

    const existing = await prisma.jobApplication.findUnique({
      where: { id },
      include: { job: true },
    });

    if (!existing) return fail("Application not found", 404);
    // Sirf apni job ki application badal sakte hain
    if (existing.job.ownerId !== session.userId) return fail("Ye application aapki job ki nahi hai", 403);

    if (status === "ACCEPTED" && existing.status !== "ACCEPTED") {
      const acceptedCount = await prisma.jobApplication.count({
        where: { jobId: existing.jobId, status: "ACCEPTED" },
      });
      if (acceptedCount >= existing.job.workersRequired) {
        return fail("Is job ke liye zaroori workers pehle hi select ho chuke hain", 400);
      }
    }

    const application = await prisma.jobApplication.update({
      where: { id },
      data: { status },
      include: {
        job: true,
        worker: { select: { id: true, name: true, phone: true, profileImage: true } },
      },
    });

    if (status === "ACCEPTED") {
      // Booking ek hi baar banegi; OTP kaam shuru karte waqt verify hota hai
      await prisma.booking.upsert({
        where: { applicationId: application.id },
        update: {},
        create: {
          jobId: application.jobId,
          applicationId: application.id,
          workerId: application.workerId,
          ownerId: application.job.ownerId,
          status: "CONFIRMED",
          otp: String(randomInt(100000, 1000000)),
          otpVerified: false,
        },
      });
    }

    if (status === "ACCEPTED" || status === "REJECTED") {
      await prisma.notification.create({
        data: {
          userId: application.workerId,
          type: status === "ACCEPTED" ? "APPLICATION_ACCEPTED" : "APPLICATION_REJECTED",
          title: "Application Update",
          body:
            status === "ACCEPTED"
              ? `Aap job "${application.job.title}" ke liye select ho gaye hain. Booking confirm hai.`
              : `Job "${application.job.title}" ke liye aapki application reject ho gayi.`,
        },
      });
    }

    return ok(application);
  } catch (error) {
    console.error("APPLICATION PATCH ERROR:", error);
    return fail("Server error", 500);
  }
}
