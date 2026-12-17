import Link from "next/link";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/getUser";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/messages";
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  UserCheck,
  Wallet,
} from "lucide-react";

export default async function OwnerWorkerProfilePage({
  params,
}: {
  params: Promise<{ workerId: string }>;
}) {
  // Worker ka phone number sirf logged-in owner/admin ko dikhe
  const viewer = await getUser();
  if (!viewer || (viewer.role !== "OWNER" && viewer.role !== "ADMIN")) redirect("/login");

  const t = await getT();
  const { workerId } = await params;

  const worker = await prisma.user.findUnique({
    where: {
      id: workerId,
    },
    include: {
      workerProfile: true,
      receivedReviews: {
        select: {
          rating: true,
        },
      },
      // Owner ko sirf apni jobs par aayi applications dikhein (doosre owners ki nahi)
      applications: {
        where: viewer.role === "ADMIN" ? {} : { job: { ownerId: viewer.userId } },
        include: {
          job: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
      },
    },
  });

  if (!worker) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-white">
        {t("ow.notFound")}
      </div>
    );
  }

  const profile = worker.workerProfile;

  const reviewCount = worker.receivedReviews.length;
  // Koi review nahi to "0.0" nahi, "New" (0.0 dekh kar lagta hai worker bura hai)
  const ratingLabel =
    reviewCount > 0
      ? `${t("wd.rating")} ${(
          worker.receivedReviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
        ).toFixed(1)} (${reviewCount})`
      : t("ow.noRating");

  // Phone/WhatsApp sirf tab, jab worker ne is owner ki kisi job par apply kiya ho
  const canContact = viewer.role === "ADMIN" || worker.applications.length > 0;

  const statusKeys: Record<string, MessageKey> = {
    APPLIED: "status.applied",
    SHORTLISTED: "status.shortlisted",
    ACCEPTED: "status.accepted",
    REJECTED: "status.rejected",
    WITHDRAWN: "status.withdrawn",
    CANCELLED: "status.cancelled",
  };
  const availabilityKeys: Record<string, MessageKey> = {
    FULL_TIME: "wp.fullTime",
    PART_TIME: "wp.partTime",
    EMERGENCY: "wp.emergency",
  };

  // Badge sirf tab, jab admin ne sach me Aadhaar verify kiya ho.
  // Pehle har worker ko "Verified Worker" aur "Trust 85%" dikhta tha, chahe profile khaali ho.
  const isVerified = profile?.isVerified === true && profile?.verificationStatus === "APPROVED";
  const trustScore = profile?.trustScore ?? 0;

  const completedFields = [
    profile?.location,
    profile?.experienceYears,
    profile?.expectedWage,
    profile?.skills?.length,
    profile?.bio,
  ].filter(Boolean).length;

  const profileStrength = Math.round((completedFields / 5) * 100);

  // Google se bane account ka phone "google_..." hota hai, wo asli number nahi
  const phoneNumber = worker.phone?.startsWith("google_") ? "" : worker.phone || "";
  const digits = phoneNumber.replace(/\D/g, "");
  // 10 digit number ke aage 91 lagayein; +91 wale number par dobara nahi
  // (pehle "+917602..." ban jaata tha "91917602...")
  const intlPhone = digits.length === 10 ? `91${digits}` : digits;

  const whatsappLink = intlPhone ? `https://wa.me/${intlPhone}` : "#";
  const callLink = intlPhone ? `tel:+${intlPhone}` : "#";

  return (
    <div className="space-y-6 pb-10 text-white">
      <Link
        href="/owner/dashboard"
        className="inline-flex items-center gap-2 text-sm font-bold text-yellow-300"
      >
        <ArrowLeft size={16} />
        {t("ow.back")}
      </Link>

      <section className="relative overflow-hidden rounded-[2rem] border border-yellow-400/20 bg-gradient-to-br from-slate-950 via-slate-900 to-black p-6 shadow-2xl">
        <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-yellow-400/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-52 w-52 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          <div className="grid h-28 w-28 place-items-center rounded-full border border-yellow-400/30 bg-yellow-400 text-4xl font-black text-black shadow-xl shadow-yellow-500/20">
            {worker.name?.charAt(0) || "W"}
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-black md:text-4xl">
                {worker.name}
              </h1>

              {isVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-400/10 px-3 py-1 text-xs font-bold text-green-300">
                  <BadgeCheck size={14} />
                  {t("wd.verified")}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300">
                  {t("od.notVerified")}
                </span>
              )}
            </div>

            <p className="mt-2 text-sm text-slate-300">
              {isVerified
                ? t("ow.verifiedSub")
                : t("ow.notVerifiedSub")}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <InfoBadge icon={<Star size={15} />} label={ratingLabel} />
              <InfoBadge icon={<ShieldCheck size={15} />} label={`${t("stats.trust")} ${trustScore}%`} />
              <InfoBadge
                icon={<Briefcase size={15} />}
                label={
                  profile?.availability && availabilityKeys[profile.availability]
                    ? t(availabilityKeys[profile.availability])
                    : profile?.availability || t("ow.available")
                }
              />
              <InfoBadge
                icon={<UserCheck size={15} />}
                label={`Profile ${profileStrength}%`}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <ProfileCard title={t("ow.location")}>
          <div className="flex items-center gap-2 text-slate-300">
            <MapPin size={18} className="text-yellow-300" />
            {profile?.location || t("ow.notAdded")}
          </div>
        </ProfileCard>

        <ProfileCard title={t("trust.experience")}>
          <p className="text-2xl font-black text-yellow-300">
            {t("wp.nYears", { count: profile?.experienceYears || 0 })}
          </p>
        </ProfileCard>

        <ProfileCard title={t("ow.wage")}>
          <div className="flex items-center gap-2">
            <Wallet size={20} className="text-green-300" />
            <p className="text-2xl font-black text-green-300">
              ₹{profile?.expectedWage || 0}
            </p>
          </div>
        </ProfileCard>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <ProfileCard title={t("ow.skills")}>
          {profile?.skills?.length ? (
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-yellow-400/10 px-3 py-1 text-sm font-bold text-yellow-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">{t("ow.noSkills")}</p>
          )}
        </ProfileCard>

        <ProfileCard title={t("ow.about")}>
          <p className="text-sm leading-6 text-slate-300">
            {profile?.bio || t("ow.noBio")}
          </p>
        </ProfileCard>
      </section>

      {canContact ? (
      <section className="grid grid-cols-2 gap-3">
        <a
          href={callLink}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-yellow-400 px-4 py-3 font-black text-black"
        >
          <Phone size={18} />
          {t("ow.call")}
        </a>

        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 font-black text-white"
        >
          <MessageCircle size={18} />
          WhatsApp
        </a>
      </section>
      ) : (
        <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          {t("ow.contactLocked")}
        </p>
      )}

      <section className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <h2 className="text-xl font-black">{t("ow.recentApps")}</h2>

        <div className="mt-4 space-y-3">
          {worker.applications.length === 0 ? (
            <p className="text-sm text-slate-400">
              {t("ow.noApps")}
            </p>
          ) : (
            worker.applications.map((app) => (
              <div
                key={app.id}
                className="rounded-2xl border border-white/10 bg-black/20 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold">{app.job.title}</p>
                    <p className="text-xs text-slate-400">
                      {t("ow.appStatus")}
                    </p>
                  </div>

                  <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-xs font-bold text-yellow-300">
                    {statusKeys[app.status] ? t(statusKeys[app.status]) : app.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function InfoBadge({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-bold text-white">
      {icon}
      {label}
    </span>
  );
}

function ProfileCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-white backdrop-blur-xl transition-all duration-300 hover:border-yellow-400/30">
      <h2 className="mb-3 text-lg font-black">{title}</h2>
      {children}
    </div>
  );
}