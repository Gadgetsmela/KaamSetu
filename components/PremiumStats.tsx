"use client";

import { Briefcase, ShieldCheck, Star, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageProvider";

const stats = [
  {
    label: "stats.workers" as const,
    value: 1200,
    suffix: "+",
    icon: Users,
  },
  {
    label: "stats.jobs" as const,
    value: 850,
    suffix: "+",
    icon: Briefcase,
  },
  {
    label: "stats.verified" as const,
    value: 100,
    suffix: "%",
    icon: ShieldCheck,
  },
  {
    label: "stats.trust" as const,
    value: 98,
    suffix: "%",
    icon: Star,
  },
];

function CountUp({ end, suffix }: { end: number; suffix: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1400;
    const stepTime = 20;
    const increment = end / (duration / stepTime);

    const timer = setInterval(() => {
      start += increment;

      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [end]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
}

export default function PremiumStats() {
  const { t } = useLanguage();
  return (
    <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.label}
            className="group relative animate-[float_6s_ease-in-out_infinite] overflow-hidden rounded-[28px] border border-yellow-400/20 bg-white/[0.06] p-6 shadow-[0_0_30px_rgba(255,215,0,0.08)] backdrop-blur-2xl transition-all duration-500 hover:-translate-y-3 hover:scale-[1.02] hover:border-yellow-300/60 hover:shadow-[0_0_55px_rgba(255,215,0,0.28)]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 via-transparent to-purple-500/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

            <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              <div className="absolute -left-10 top-0 h-40 w-40 rounded-full bg-yellow-400/20 blur-3xl" />
              <div className="absolute bottom-0 right-0 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl" />
            </div>

            <div className="relative z-10">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-400/15 text-yellow-300 ring-1 ring-yellow-300/30 shadow-[0_0_25px_rgba(255,215,0,0.18)] transition-all duration-500 group-hover:scale-110 group-hover:bg-yellow-400/25">
                <Icon size={23} />
              </div>

              <h3 className="bg-gradient-to-r from-yellow-200 via-yellow-400 to-amber-500 bg-clip-text text-4xl font-extrabold text-transparent drop-shadow">
                <CountUp end={item.value} suffix={item.suffix} />
              </h3>

              <p className="mt-2 text-sm font-semibold text-white/75">
                {t(item.label)}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}