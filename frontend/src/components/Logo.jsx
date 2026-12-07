export const LogoMark = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M32 7 L36 13 L32 19 L28 13 Z" fill="#D4AF37" />
    <path d="M12 52 V24 L24 40 L32 26 L40 40 L52 24 V52" fill="none" stroke="#D4AF37" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M20 52 V36 M44 52 V36" stroke="#E9D9A6" strokeWidth="2" strokeLinecap="round" opacity=".6" />
  </svg>
);

export const Logo = () => (
  <span className="flex items-center gap-2.5">
    <LogoMark className="w-7 h-7" />
    <span className="font-display text-lg tracking-[0.28em] text-bone">memorable</span>
  </span>
);
