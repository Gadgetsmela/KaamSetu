import BrandSplash from "@/components/BrandSplash";
import Link from "next/link";
import PremiumStats from "@/components/PremiumStats";
import { getT } from "@/lib/i18n/server";

import {
  ShieldCheck,
  Briefcase,
  Users,
  Star,
  Bell,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
} from "lucide-react";

export default async function HomePage() {
  const t = await getT();
  return (
    <div className="space-y-10 pb-10">
      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] border border-yellow-500/10 bg-[#0b0b0f] p-6 shadow-[0_0_60px_rgba(255,215,0,0.06)] sm:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#7c3aed22,transparent_35%)]" />
        <div className="absolute inset-0 bg-gradient-to-br from-black via-[#11111a] to-[#18181f]" />

        <div className="relative space-y-8">
          {/* TOP BADGE */}
          <div className="inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-sm font-medium text-yellow-300 backdrop-blur-xl">
            <ShieldCheck size={16} />
            {t("home.badge")}
          </div>

          {/* HERO CONTENT */}
          <div className="max-w-4xl">
            <h1 className="text-5xl font-extrabold leading-tight tracking-tight text-white sm:text-7xl">
              {t("home.hero.before")}{" "}
              <span className="bg-gradient-to-r from-yellow-300 to-amber-500 bg-clip-text text-transparent">
                {t("home.hero.highlight")}
              </span>{" "}
              {t("home.hero.after")}
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-300 sm:text-xl">
              {t("home.hero.sub")}
            </p>
          </div>

          {/* CTA BUTTONS */}
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              href="/role-select"
              className="group inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-yellow-300 to-yellow-500 px-8 py-4 text-lg font-bold text-black transition-all duration-300 hover:scale-105 hover:shadow-[0_0_35px_rgba(255,215,0,0.45)]"
            >
              {t("home.getStarted")}
              <ArrowRight
                size={20}
                className="ml-2 transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/jobs"
              className="rounded-2xl border border-white/10 bg-white/5 px-8 py-4 text-center text-lg font-semibold text-white backdrop-blur-xl transition-all duration-300 hover:border-yellow-300/30 hover:bg-white/10"
            >
              {t("home.browseJobs")}
            </Link>
          </div>

          {/* PREMIUM STATS */}
          <PremiumStats />
        </div>
      </section>

      {/* FEATURES */}
      <section className="rounded-[32px] border border-white/10 bg-[#0f1117] p-6 shadow-[0_0_40px_rgba(255,215,0,0.04)] sm:p-10">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[4px] text-yellow-400">
            {t("home.features.kicker")}
          </p>

          <h2 className="text-4xl font-extrabold text-white sm:text-5xl">
            {t("home.features.title")}
          </h2>

          <p className="mt-4 text-lg text-gray-400">
            {t("home.features.sub")}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <FeatureCard
            icon={<BadgeCheck size={26} />}
            title={t("home.f1.title")}
            description={t("home.f1.desc")}
          />

          <FeatureCard
            icon={<ShieldCheck size={26} />}
            title={t("home.f2.title")}
            description={t("home.f2.desc")}
          />

          <FeatureCard
            icon={<Star size={26} />}
            title={t("home.f3.title")}
            description={t("home.f3.desc")}
          />

          <FeatureCard
            icon={<Bell size={26} />}
            title={t("home.f4.title")}
            description={t("home.f4.desc")}
          />

          <FeatureCard
            icon={<Briefcase size={26} />}
            title={t("home.f5.title")}
            description={t("home.f5.desc")}
          />

          <FeatureCard
            icon={<Users size={26} />}
            title={t("home.f6.title")}
            description={t("home.f6.desc")}
          />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="rounded-[32px] border border-white/10 bg-[#0f1117] p-6 sm:p-10">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[4px] text-yellow-400">
            {t("home.how.kicker")}
          </p>

          <h2 className="text-4xl font-extrabold text-white sm:text-5xl">
            {t("home.how.title")}
          </h2>

          <p className="mt-4 text-lg text-gray-400">
            {t("home.how.sub")}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Worker Flow */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <div className="mb-6 flex items-center gap-4">
              <div className="rounded-2xl bg-yellow-400/15 p-4 text-yellow-300">
                <Users size={30} />
              </div>

              <div>
                <h3 className="text-3xl font-bold text-white">
                  {t("home.workers.title")}
                </h3>

                <p className="text-gray-400">
                  {t("home.workers.sub")}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <StepCard
                number="01"
                title={t("home.w1.title")}
                desc={t("home.w1.desc")}
              />

              <StepCard
                number="02"
                title={t("home.w2.title")}
                desc={t("home.w2.desc")}
              />

              <StepCard
                number="03"
                title={t("home.w3.title")}
                desc={t("home.w3.desc")}
              />
            </div>
          </div>

          {/* Owner Flow */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <div className="mb-6 flex items-center gap-4">
              <div className="rounded-2xl bg-yellow-400/15 p-4 text-yellow-300">
                <Briefcase size={30} />
              </div>

              <div>
                <h3 className="text-3xl font-bold text-white">
                  {t("home.owners.title")}
                </h3>

                <p className="text-gray-400">
                  {t("home.owners.sub")}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <StepCard
                number="01"
                title={t("home.o1.title")}
                desc={t("home.o1.desc")}
              />

              <StepCard
                number="02"
                title={t("home.o2.title")}
                desc={t("home.o2.desc")}
              />

              <StepCard
                number="03"
                title={t("home.o3.title")}
                desc={t("home.o3.desc")}
              />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="rounded-[32px] border border-white/10 bg-[#0f1117] px-6 py-10 sm:px-10">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <h2 className="text-4xl font-extrabold text-yellow-400">
              KaamSetu
            </h2>

            <p className="mt-4 text-gray-400">
              {t("home.footer.tagline")}
            </p>

            <p className="mt-2 text-gray-500">
              {t("home.footer.sub")}
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-xl font-bold text-white">
              {t("home.footer.platform")}
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>{t("home.footer.findJobs")}</li>
              <li>{t("home.footer.hireWorkers")}</li>
              <li>{t("home.footer.workerDashboard")}</li>
              <li>{t("home.footer.ownerDashboard")}</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xl font-bold text-white">
              {t("home.footer.features")}
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>{t("home.footer.aadhaar")}</li>
              <li>{t("home.f2.title")}</li>
              <li>{t("home.f6.title")}</li>
              <li>{t("home.f4.title")}</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xl font-bold text-white">
              {t("home.footer.legal")}
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>{t("home.footer.privacy")}</li>
              <li>{t("home.footer.terms")}</li>
              <li>{t("home.footer.support")}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-gray-500">
          {t("home.footer.copyright")}
        </div>
      </footer>
    </div>
  );
}

/* FEATURE CARD */
function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-yellow-300/30 hover:shadow-[0_0_40px_rgba(255,215,0,0.08)]">
      <div className="mb-5 inline-flex rounded-2xl bg-yellow-400/10 p-4 text-yellow-300 ring-1 ring-yellow-300/20">
        {icon}
      </div>

      <h3 className="text-2xl font-bold text-white">{title}</h3>

      <p className="mt-3 leading-relaxed text-gray-400">
        {description}
      </p>
    </div>
  );
}

/* STEP CARD */
function StepCard({
  number,
  title,
  desc,
}: {
  number: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 transition-all duration-300 hover:border-yellow-300/20 hover:bg-white/10">
      <div className="flex items-start gap-4">
        <div className="text-3xl font-black text-yellow-400">
          {number}
        </div>

        <div>
          <h4 className="text-2xl font-bold text-white">
            {title}
          </h4>

          <p className="mt-2 text-gray-400">{desc}</p>
        </div>
      </div>
    </div>
  );
}