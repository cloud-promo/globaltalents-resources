export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" rx="9" fill={light ? "#fffdf8" : "#1d5a45"} />
        <path d="M10 8v16M22 8l-9 8.5L22 24" fill="none" stroke={light ? "#1d5a45" : "#fffdf8"} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="24.5" cy="16" r="2.4" fill="#c98a1b" />
      </svg>
      <span className={`font-display text-xl font-bold ${light ? "text-white" : "text-forest-strong"}`}>Kalanso</span>
    </span>
  );
}
