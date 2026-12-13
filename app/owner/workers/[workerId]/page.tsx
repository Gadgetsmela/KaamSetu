import Link from "next/link";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/getUser";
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
      applications: {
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
        Worker not found.
      </div>
    );
  }

  const profile = worker.workerProfile;

  const reviewCount = worker.receivedReviews.length;
  // Koi review nahi to "0.0" nahi, "New" (0.0 dekh kar lagta hai worker bura hai)
  const ratingLabel =
    reviewCount > 0
      ? `Rating ${(
          worker.receivedReviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
        ).toFixed(1)} (${reviewCount})`
      : "Abhi koi rating nahi";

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
        Back to Dashboard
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
                  Verified Worker
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300">
                  Abhi verified nahi
                </span>
              )}
            </div>

            <p className="mt-2 text-sm text-slate-300">
              {isVerified
                ? "Aadhaar verified worker. Skills, experience aur rating neeche dekhein."
                : "Is worker ka Aadhaar abhi verify nahi hua hai."}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <InfoBadge icon={<Star size={15} />} label={ratingLabel} />
              <InfoBadge icon={<ShieldCheck size={15} />} label={`Trust ${trustScore}%`} />
              <InfoBadge
                icon={<Briefcase size={15} />}
                label={profile?.availability || "Available"}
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
        <ProfileCard title="Location">
          <div className="flex items-center gap-2 text-slate-300">
            <MapPin size={18} className="text-yellow-300" />
            {profile?.location || "Not added"}
          </div>
        </ProfileCard>

        <ProfileCard title="Experience">
          <p className="text-2xl font-black text-yellow-300">
            {profile?.experienceYears || 0} Years
          </p>
        </ProfileCard>

        <ProfileCard title="Expected Budget">
          <div className="flex items-center gap-2">
            <Wallet size={20} className="text-green-300" />
            <p className="text-2xl font-black text-green-300">
              ₹{profile?.expectedWage || 0}
            </p>
          </div>
        </ProfileCard>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <ProfileCard title="Skills">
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
            <p className="text-sm text-slate-400">No skills added.</p>
          )}
        </ProfileCard>

        <ProfileCard title="About Worker">
          <p className="text-sm leading-6 text-slate-300">
            {profile?.bio || "Worker ne abhi apna bio add nahi kiya hai."}
          </p>
        </ProfileCard>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <a
          href={callLink}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-yellow-400 px-4 py-3 font-black text-black"
        >
          <Phone size={18} />
          Call Worker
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

      <section className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <h2 className="text-xl font-black">Recent Applications</h2>

        <div className="mt-4 space-y-3">
          {worker.applications.length === 0 ? (
            <p className="text-sm text-slate-400">
              Is worker ki recent applications nahi mili.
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
                      Application status
                    </p>
                  </div>

                  <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-xs font-bold text-yellow-300">
                    {app.status}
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