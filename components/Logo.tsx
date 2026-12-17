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
      <rect width="32" height="32" rx="7" fill="#facc15" />
      {/* Pul: mehraab (arch), sadak, taar aur do khambe */}
      <g transform="translate(0 -2.6)" stroke="#0a0a0a" strokeLinecap="round" fill="none">
        <path d="M5 20 Q16 6 27 20" strokeWidth="2.6" />
        <path d="M3.5 20 H28.5" strokeWidth="2.6" />
        <path d="M10.5 15.8 V20 M16 14.2 V20 M21.5 15.8 V20" strokeWidth="1.7" />
        <path d="M8 21 V25.5 M24 21 V25.5" strokeWidth="2.6" />
      </g>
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
