import Link from "next/link";
import { ArrowRight, BadgeCheck, KeyRound, Star } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { prisma } from "@/lib/prisma";
import { LogoMark } from "@/components/Logo";

// Home page: do saaf raaste (kaam chahiye / kaarigar chahiye), kaam ki
// categories, aur bharose ke 3 asli kaaran. Koi nakli number nahi.

// Category tile → /jobs?q=<category> (jobs page isi se search bharta hai)
const CATEGORIES = [
  { q: "Mason", key: "skill.mason", icon: "🧱" },
  { q: "Painter", key: "skill.painter", icon: "🎨" },
  { q: "Electrician", key: "skill.electrician", icon: "⚡" },
  { q: "Plumber", key: "skill.plumber", icon: "🔧" },
  { q: "Carpenter", key: "skill.carpenter", icon: "🪚" },
  { q: "Helper", key: "skill.helper", icon: "🧰" },
  { q: "Cleaner", key: "skill.cleaner", icon: "🧹" },
  { q: "Driver", key: "skill.driver", icon: "🚗" },
] as const;

// Asli ginti tabhi dikhayein jab itni ho ki bharosa badhaye
const MIN_WORKERS_TO_SHOW = 20;

async function getCounts() {
  try {
    const [workers, jobs] = await Promise.all([
      prisma.user.count({ where: { role: "WORKER", isActive: true } }),
      prisma.job.count(),
    ]);
    return { workers, jobs };
  } catch {
    return { workers: 0, jobs: 0 };
  }
}

export default async function HomePage() {
  const t = await getT();
  const counts = await getCounts();

  return (
    <div className="space-y-12 pb-12 pt-4">
      {/* HERO */}
      <section className="rounded-3xl border border-white/10 bg-[#141418] p-6 sm:p-12">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-sm font-semibold text-zinc-300">
          <span className="h-2 w-2 rounded-full bg-green-400" aria-hidden="true" />
          {t("home.badge")}
        </p>

        <h1 className="mt-6 max-w-3xl text-5xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-7xl">
          {t("home.hero.title")}
        </h1>

        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-300 sm:text-xl">
          {t("home.hero.sub")}
        </p>

        {/* Do raaste: worker aur owner */}
        <div className="mt-8 grid gap-3 sm:max-w-2xl sm:grid-cols-2">
          <Link
            href="/signup?role=WORKER"
            className="group flex flex-col rounded-2xl bg-yellow-400 px-6 py-4 text-black transition hover:bg-yellow-300"
          >
            <span className="flex items-center justify-between text-xl font-extrabold">
              {t("home.cta.worker")}
              <ArrowRight size={22} className="transition group-hover:translate-x-1" />
            </span>
            <span className="text-sm font-semibold opacity-75">{t("home.cta.workerHint")}</span>
          </Link>

          <Link
            href="/signup?role=OWNER"
            className="group flex flex-col rounded-2xl border border-white/20 px-6 py-4 text-white transition hover:border-white/40 hover:bg-white/5"
          >
            <span className="flex items-center justify-between text-xl font-extrabold">
              {t("home.cta.owner")}
              <ArrowRight size={22} className="transition group-hover:translate-x-1" />
            </span>
            <span className="text-sm font-semibold text-zinc-400">{t("home.cta.ownerHint")}</span>
          </Link>
        </div>

        {counts.workers >= MIN_WORKERS_TO_SHOW && (
          <p className="mt-6 text-sm font-semibold text-zinc-400">
            {t("home.stats.line", { workers: counts.workers, jobs: counts.jobs })}
          </p>
        )}
      </section>

      {/* CATEGORIES */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">{t("home.cats.title")}</h2>
          <Link href="/jobs" className="shrink-0 text-sm font-bold text-yellow-400 hover:text-yellow-300">
            {t("home.cats.all")} →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.q}
              href={`/jobs?q=${encodeURIComponent(cat.q)}`}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#141418] p-4 transition hover:border-white/25"
            >
              <span className="text-3xl" aria-hidden="true">{cat.icon}</span>
              <span className="text-lg font-bold text-white">{t(cat.key)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* TRUST: 3 asli kaaran */}
      <section>
        <h2 className="mb-4 text-2xl font-extrabold text-white sm:text-3xl">{t("home.trust.title")}</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <TrustCard icon={<BadgeCheck size={24} />} title={t("home.t1.title")} desc={t("home.t1.desc")} />
          <TrustCard icon={<KeyRound size={24} />} title={t("home.t2.title")} desc={t("home.t2.desc")} />
          <TrustCard icon={<Star size={24} />} title={t("home.t3.title")} desc={t("home.t3.desc")} />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section>
        <h2 className="mb-4 text-2xl font-extrabold text-white sm:text-3xl">{t("home.how.title")}</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          <FlowCard
            title={t("home.workers.title")}
            sub={t("home.workers.sub")}
            steps={[
              [t("home.w1.title"), t("home.w1.desc")],
              [t("home.w2.title"), t("home.w2.desc")],
              [t("home.w3.title"), t("home.w3.desc")],
            ]}
          />
          <FlowCard
            title={t("home.owners.title")}
            sub={t("home.owners.sub")}
            steps={[
              [t("home.o1.title"), t("home.o1.desc")],
              [t("home.o2.title"), t("home.o2.desc")],
              [t("home.o3.title"), t("home.o3.desc")],
            ]}
          />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 pt-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <LogoMark size={28} />
              <span className="text-xl font-extrabold text-white">
                Kaam<span className="text-yellow-400">Setu</span>
              </span>
            </div>
            <p className="mt-3 text-zinc-400">{t("home.footer.tagline")}</p>
            <p className="mt-1 text-sm text-zinc-500">{t("home.footer.sub")}</p>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-zinc-400">
            <Link href="/jobs" className="hover:text-white">{t("home.footer.findJobs")}</Link>
            <Link href="/signup?role=OWNER" className="hover:text-white">{t("home.footer.hireWorkers")}</Link>
            <Link href="/login" className="hover:text-white">{t("auth.login")}</Link>
            <Link href="/privacy" className="hover:text-white">{t("home.footer.privacy")}</Link>
            <Link href="/terms" className="hover:text-white">{t("home.footer.terms")}</Link>
          </nav>
        </div>

        <p className="mt-8 text-center text-sm text-zinc-500">{t("home.footer.copyright")}</p>
      </footer>
    </div>
  );
}

function TrustCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#141418] p-5">
      <div className="mb-3 inline-flex rounded-xl bg-white/5 p-2.5 text-yellow-400">{icon}</div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      <p className="mt-1 leading-relaxed text-zinc-400">{desc}</p>
    </div>
  );
}

function FlowCard({ title, sub, steps }: { title: string; sub: string; steps: [string, string][] }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#141418] p-5 sm:p-6">
      <h3 className="text-xl font-extrabold text-white">{title}</h3>
      <p className="text-zinc-400">{sub}</p>
      <ol className="mt-5 space-y-4">
        {steps.map(([stepTitle, stepDesc], i) => (
          <li key={stepTitle} className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-sm font-bold text-white">
              {i + 1}
            </span>
            <div>
              <p className="font-bold text-white">{stepTitle}</p>
              <p className="text-zinc-400">{stepDesc}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
