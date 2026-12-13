// KaamSetu ka nishaan: peele dabbe me ek pul (setu), kaam aur kaarigar ko jodta hua.
// Ye hi nishaan app icon aur WhatsApp DP me bhi chal sakta hai.
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="8" fill="#facc15" />
      {/* Pul ka mehraab (arch) */}
      <path
        d="M5 21 Q16 7 27 21"
        fill="none"
        stroke="#0a0a0a"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Pul ki sadak */}
      <path d="M4 21 H28" stroke="#0a0a0a" strokeWidth="2.6" strokeLinecap="round" />
      {/* Khambe */}
      <path
        d="M10.5 15.2 V21 M16 12.5 V21 M21.5 15.2 V21"
        stroke="#0a0a0a"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className="text-2xl font-extrabold tracking-tight text-white">
        Kaam<span className="text-yellow-400">Setu</span>
      </span>
    </span>
  );
}
