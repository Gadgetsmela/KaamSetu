"use client";

import { useLanguage } from "./LanguageProvider";

// Booking kahan tak pahunchi: Accept → OTP se kaam shuru → Poora.
// Dono (owner aur worker) ko ek nazar me pata chale ki ab kya hona hai.
const STEPS = ["bs.accepted", "bs.started", "bs.done"] as const;

function stepIndex(status: string) {
  if (status === "COMPLETED" || status === "REVIEWED") return 2;
  if (status === "IN_PROGRESS") return 1;
  return 0;
}

export default function BookingSteps({ status }: { status: string }) {
  const { t } = useLanguage();
  if (status === "CANCELLED") return null;
  const current = stepIndex(status);

  return (
    <ol className="mt-3 flex items-center gap-2" aria-label={t("bs.label")}>
      {STEPS.map((key, i) => {
        const done = i <= current;
        return (
          <li key={key} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                done ? "bg-yellow-400 text-black" : "border border-white/20 text-zinc-500"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            <span className={`text-xs font-semibold ${done ? "text-white" : "text-zinc-500"}`}>{t(key)}</span>
            {i < STEPS.length - 1 && (
              <span className={`h-px flex-1 ${i < current ? "bg-yellow-400" : "bg-white/15"}`} aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
