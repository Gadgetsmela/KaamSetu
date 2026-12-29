import Link from "next/link";

// Khaali screen par sirf "kuch nahi" nahi: ek chhota chitra aur agla kadam
export default function EmptyState({
  icon,
  text,
  actionHref,
  actionLabel,
}: {
  icon: string;
  text: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center">
      <span className="text-5xl" aria-hidden="true">{icon}</span>
      <p className="mt-3 max-w-sm font-semibold text-zinc-300">{text}</p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-5 rounded-full bg-yellow-400 px-5 py-2.5 font-bold text-black transition hover:bg-yellow-300"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
