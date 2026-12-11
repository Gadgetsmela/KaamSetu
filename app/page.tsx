import BrandSplash from "@/components/BrandSplash";
import Link from "next/link";
import PremiumStats from "@/components/PremiumStats";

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

export default function HomePage() {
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
            Verified Workers • Trusted Owners
          </div>

          {/* HERO CONTENT */}
          <div className="max-w-4xl">
            <h1 className="text-5xl font-extrabold leading-tight tracking-tight text-white sm:text-7xl">
              India’s Trusted{" "}
              <span className="bg-gradient-to-r from-yellow-300 to-amber-500 bg-clip-text text-transparent">
                Local Hiring
              </span>{" "}
              Platform
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-300 sm:text-xl">
              KaamSetu verified workers aur trusted owners ko ek secure
              platform par connect karta hai — fast hiring, OTP booking aur
              trusted work flow ke saath.
            </p>
          </div>

          {/* CTA BUTTONS */}
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              href="/role-select"
              className="group inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-yellow-300 to-yellow-500 px-8 py-4 text-lg font-bold text-black transition-all duration-300 hover:scale-105 hover:shadow-[0_0_35px_rgba(255,215,0,0.45)]"
            >
              Get Started
              <ArrowRight
                size={20}
                className="ml-2 transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/jobs"
              className="rounded-2xl border border-white/10 bg-white/5 px-8 py-4 text-center text-lg font-semibold text-white backdrop-blur-xl transition-all duration-300 hover:border-yellow-300/30 hover:bg-white/10"
            >
              Browse Jobs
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
            Premium Features
          </p>

          <h2 className="text-4xl font-extrabold text-white sm:text-5xl">
            Built for Trusted Hiring
          </h2>

          <p className="mt-4 text-lg text-gray-400">
            KaamSetu secure aur trusted hiring experience provide karta hai.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <FeatureCard
            icon={<BadgeCheck size={26} />}
            title="Aadhaar Verified"
            description="Verified workers aur trusted owners."
          />

          <FeatureCard
            icon={<ShieldCheck size={26} />}
            title="OTP Booking"
            description="Secure booking confirmation flow."
          />

          <FeatureCard
            icon={<Star size={26} />}
            title="Real Reviews"
            description="Worker ratings aur trust system."
          />

          <FeatureCard
            icon={<Bell size={26} />}
            title="Emergency Support"
            description="Safety-first emergency reporting system."
          />

          <FeatureCard
            icon={<Briefcase size={26} />}
            title="Booking History"
            description="Complete work booking records."
          />

          <FeatureCard
            icon={<Users size={26} />}
            title="Secure Hiring"
            description="Spam-free trusted hiring platform."
          />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="rounded-[32px] border border-white/10 bg-[#0f1117] p-6 sm:p-10">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[4px] text-yellow-400">
            How KaamSetu Works
          </p>

          <h2 className="text-4xl font-extrabold text-white sm:text-5xl">
            Fast • Trusted • Secure Hiring
          </h2>

          <p className="mt-4 text-lg text-gray-400">
            Workers aur Owners dono ke liye simple aur secure process.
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
                  For Workers
                </h3>

                <p className="text-gray-400">
                  Rozgar opportunities near you
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <StepCard
                number="01"
                title="Create Profile"
                desc="Apna skills, experience aur location add karein."
              />

              <StepCard
                number="02"
                title="Apply for Jobs"
                desc="Nearby jobs browse karke instantly apply karein."
              />

              <StepCard
                number="03"
                title="Get Hired Securely"
                desc="Verified owners ke saath trusted booking flow."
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
                  For Owners
                </h3>

                <p className="text-gray-400">
                  Hire trusted local workers
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <StepCard
                number="01"
                title="Post a Job"
                desc="Kaam details aur budget add karein."
              />

              <StepCard
                number="02"
                title="Review Applications"
                desc="Verified workers profile aur reviews dekhein."
              />

              <StepCard
                number="03"
                title="Book with Trust"
                desc="OTP booking aur secure hiring process."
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
              Rozgar ki jaankari har haath tak.
            </p>

            <p className="mt-2 text-gray-500">
              Trusted workers aur verified hiring platform.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-xl font-bold text-white">
              Platform
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>Find Jobs</li>
              <li>Hire Workers</li>
              <li>Worker Dashboard</li>
              <li>Owner Dashboard</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xl font-bold text-white">
              Features
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>Aadhaar Verification</li>
              <li>OTP Booking</li>
              <li>Secure Hiring</li>
              <li>Emergency Support</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xl font-bold text-white">
              Legal
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>Privacy Policy</li>
              <li>Terms & Conditions</li>
              <li>Support</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-gray-500">
          © 2026 KaamSetu. All rights reserved.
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