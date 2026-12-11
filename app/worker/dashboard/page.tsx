import Link from "next/link";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth/session";
import {
  CheckCircle,
  ClipboardList,
  Star,
  Trophy,
  Bell,
} from "lucide-react";
import SmartTrustCard from "@/components/worker/SmartTrustCard";

export const dynamic = "force-dynamic";

export default async function WorkerDashboard() {
  // Login nahi hai to seedha login page par bhej dega (khali "Please login again" nahi)
  const session = await requireRole("WORKER");
  const user = { userId: session.userId, name: session.name };

  const workerProfile = await prisma.workerProfile.findUnique({
    where: {
      userId: user.userId,
    },
  });

  const jobs = await prisma.job.findMany({
    take: 6,
    orderBy: {
      createdAt: "desc",
    },
  });

  const appliedJobs = await prisma.jobApplication.count({
    where: {
      workerId: user.userId,
    },
  });

  const acceptedJobs = await prisma.jobApplication.count({
    where: {
      workerId: user.userId,
      status: "ACCEPTED",
    },
  });

  const completedWork = await prisma.booking.count({
    where: {
      workerId: user.userId,
      status: "COMPLETED",
    },
  });

  const reviews = await prisma.review.findMany({
    where: {
      revieweeId: user.userId,
    },
    select: {
      rating: true,
    },
  });

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : "0.0";

  const stats = [
    {
      title: "Applied Jobs",
      value: appliedJobs,
      icon: ClipboardList,
    },
    {
      title: "Accepted Jobs",
      value: acceptedJobs,
      icon: CheckCircle,
    },
    {
      title: "Completed Work",
      value: completedWork,
      icon: Trophy,
    },
    {
      title: "Rating",
      value: avgRating,
      icon: Star,
    },
  ];

  const verificationLabel = workerProfile?.isVerified
    ? "✅ Verified Worker"
    : workerProfile?.verificationStatus === "REJECTED"
    ? "❌ Verification Rejected"
    : workerProfile?.verificationStatus === "APPROVED"
    ? "✅ Verification Approved"
    : "⏳ Verification Pending";

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pb-12 pt-4">
      {/* TOP */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black text-white">
            Worker Dashboard
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Discover trusted work opportunities near you.
          </p>
        </div>

        <div className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-4 py-2 text-sm font-semibold text-yellow-300">
          {verificationLabel}
        </div>
      </div>

      {/* TRUST CARD */}
      <div className="rounded-3xl border border-yellow-500/20 bg-gradient-to-br from-zinc-900/95 to-black/95 p-5 shadow-[0_0_35px_rgba(0,0,0,0.45)]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-white">
              Your Trust Profile
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Higher trust score helps owners hire you faster.
            </p>
          </div>

          <Link
            href="/worker/profile"
            className="rounded-full bg-yellow-400 px-4 py-2 text-xs font-black text-black"
          >
            Edit Profile
          </Link>
        </div>

        <SmartTrustCard
          trustScore={workerProfile?.trustScore || 0}
          aadhaarVerified={
            Boolean(workerProfile?.isVerified) ||
            Boolean(workerProfile?.verifiedBadge)
          }
          isOnline={true}
          experienceYears={workerProfile?.experienceYears || 0}
          profileStrength={workerProfile?.profileStrength || 0}
        />
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-3xl border border-yellow-500/10 bg-gradient-to-br from-zinc-900/95 to-black/95 p-5 shadow-[0_0_35px_rgba(0,0,0,0.45)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-yellow-400/30"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-400/10 text-yellow-300">
                <Icon size={22} />
              </div>

              <h3 className="text-3xl font-black text-white">
                {item.value}
              </h3>

              <p className="mt-2 text-sm text-zinc-400">
                {item.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* ACTION BUTTONS */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link
          href="/worker/notifications"
          className="flex items-center justify-center gap-3 rounded-3xl border border-yellow-500/20 bg-black/40 p-5 font-bold text-white transition hover:border-yellow-400/30 hover:bg-yellow-400/5"
        >
          <Bell size={20} />
          Notifications
        </Link>

        <Link
          href="/jobs"
          className="rounded-3xl bg-gradient-to-r from-yellow-300 to-yellow-400 p-5 text-center text-lg font-black text-black shadow-[0_0_35px_rgba(250,204,21,0.35)] transition hover:shadow-[0_0_35px_rgba(250,204,21,0.8)]"
        >
          Browse Jobs
        </Link>
      </div>

      {/* PROFILE ALERT */}
      {(!workerProfile || (workerProfile.profileStrength || 0) < 80) && (
        <Link
          href="/worker/profile"
          className="flex items-center justify-center rounded-3xl border border-yellow-500/20 bg-gradient-to-r from-yellow-400/10 to-yellow-300/10 px-6 py-5 text-center text-lg font-bold text-yellow-100 shadow-[0_0_25px_rgba(250,204,21,0.08)] transition hover:border-yellow-400/40"
        >
          ⚡ Complete your profile to increase trust score and get hired faster!
        </Link>
      )}

      {/* JOBS */}
      <div>
        <h2 className="mb-6 text-3xl font-black text-white">
          🔥 Latest Opportunities
        </h2>

        {jobs.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-black/40 p-8 text-zinc-400">
            No jobs available right now.
          </div>
        ) : (
          <div className="grid gap-5">
            {jobs.map((job) => (
              <Link
                key={job.id}
                href={`/worker/jobs/${job.id}`}
                className="rounded-3xl border border-yellow-500/10 bg-gradient-to-br from-zinc-900/95 to-black/95 p-6 shadow-[0_0_35px_rgba(0,0,0,0.45)] backdrop-blur-xl transition duration-300 hover:border-yellow-400/30 hover:shadow-[0_0_40px_rgba(250,204,21,0.12)]"
              >
                <h4 className="mb-4 text-2xl font-black text-white">
                  {job.title}
                </h4>

                <p className="mb-4 text-sm leading-6 text-zinc-400">
                  {job.description ||
                    "Immediate joining required for this local work opportunity."}
                </p>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-xs font-semibold text-yellow-300">
                    Verified Owner
                  </span>

                  <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                    Urgent Hiring
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-4 text-sm text-zinc-400">
                  <span>📍 {job.location || "Location not added"}</span>

                  <span>
                    💰 {job.budgetMax ? `₹${job.budgetMin} - ₹${job.budgetMax}` : "Wage not added"}
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <span className="text-xs text-zinc-500">
                    Posted recently
                  </span>

                  <span className="rounded-full bg-yellow-400 px-5 py-2 text-sm font-bold text-black shadow-[0_0_20px_rgba(250,204,21,0.35)]">
                    View Job
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}