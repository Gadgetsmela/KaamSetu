import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/getUser";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/messages";
import ApplicationActions from "@/components/jobs/ApplicationActions";
import VerifiedBadge from "@/components/VerifiedBadge";

const statusKeys: Record<string, MessageKey> = {
  APPLIED: "status.applied",
  SHORTLISTED: "status.shortlisted",
  ACCEPTED: "status.accepted",
  REJECTED: "status.rejected",
  WITHDRAWN: "status.withdrawn",
  CANCELLED: "status.cancelled",
};

export default async function OwnerJobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getUser();
  if (!user || user.role !== "OWNER") redirect("/login");

  const t = await getT();
  const { id } = await params;

  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      applications: {
        orderBy: { createdAt: "desc" },
        include: {
          worker: {
            // Sirf zaroori fields; Aadhaar number/photos owner ko nahi bhejte
            select: {
              id: true,
              name: true,
              workerProfile: { select: { verificationStatus: true } },
            },
          },
        },
      },
    },
  });

  // Dusre owner ki job ho to bhi "not found" (pehle koi bhi kisi ki job dekh sakta tha)
  if (!job || job.ownerId !== user.userId) {
    return <div className="p-4 text-white">{t("jobDetail.notFound")}</div>;
  }

  return (
    <div className="space-y-4 p-4">
      <h2 className="text-2xl font-bold text-white">{job.title}</h2>
      <p className="text-white">{job.description}</p>
      <p className="text-white">📍 {job.location}</p>
      <p className="text-white">
        {t("od.applications")}: {job.applications.length}
      </p>

      <div className="space-y-3">
        {job.applications.length === 0 && (
          <p className="card text-white">{t("od.noApps")}</p>
        )}
        {job.applications.map((app) => (
          <div key={app.id} className="card space-y-2">
            <Link href={`/owner/workers/${app.workerId}`} className="font-bold text-white underline">
              {app.worker?.name || t("worker")}
            </Link>

            <VerifiedBadge status={app.worker?.workerProfile?.verificationStatus} />

            <p className="text-sm font-bold text-yellow-300">
              {statusKeys[app.status] ? t(statusKeys[app.status]) : app.status}
            </p>

            {app.status !== "ACCEPTED" && app.status !== "REJECTED" && (
              <ApplicationActions applicationId={app.id} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
