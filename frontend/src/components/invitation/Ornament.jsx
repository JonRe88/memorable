const Corner = ({ motif, className }) => {
  if (motif === "deco") return (
    <svg viewBox="0 0 60 60" className={className}><path d="M2 58 V2 H58" fill="none" stroke="currentColor" strokeWidth="1" /><path d="M8 58 V8 H58" fill="none" stroke="currentColor" strokeWidth=".6" />{[14, 22, 30].map((r) => <path key={r} d={`M8 ${8 + r} A${r} ${r} 0 0 0 ${8 + r} 8`} fill="none" stroke="currentColor" strokeWidth=".6" />)}</svg>
  );
  if (motif === "botanico") return (
    <svg viewBox="0 0 60 60" className={className}><path d="M4 56 C 14 40, 22 24, 44 6" fill="none" stroke="currentColor" strokeWidth=".9" />{[[12, 42, -40], [18, 32, -30], [26, 22, -20], [34, 14, -10]].map(([x, y, a], i) => <ellipse key={i} cx={x} cy={y} rx="7" ry="2.6" transform={`rotate(${a} ${x} ${y})`} fill="currentColor" opacity=".55" />)}</svg>
  );
  if (motif === "estrellas") return (
    <svg viewBox="0 0 60 60" className={className}>{[[10, 10, 3], [28, 18, 2], [16, 34, 1.6], [42, 8, 1.4]].map(([x, y, s], i) => <path key={i} d={`M${x} ${y - s * 2} L${x + s * 0.5} ${y - s * 0.5} L${x + s * 2} ${y} L${x + s * 0.5} ${y + s * 0.5} L${x} ${y + s * 2} L${x - s * 0.5} ${y + s * 0.5} L${x - s * 2} ${y} L${x - s * 0.5} ${y - s * 0.5}Z`} fill="currentColor" />)}<path d="M10 10 L28 18 L16 34" fill="none" stroke="currentColor" strokeWidth=".4" opacity=".6" /></svg>
  );
  if (motif === "orla") return (
    <svg viewBox="0 0 60 60" className={className}><path d="M2 40 V2 H40" fill="none" stroke="currentColor" strokeWidth=".8" /><path d="M10 10 l4 -4 l4 4 l-4 4z" fill="currentColor" /><path d="M2 2 L10 10" stroke="currentColor" strokeWidth=".6" /></svg>
  );
  return null;
};

export const Ornament = ({ motif, size = "w-14 h-14 sm:w-20 sm:h-20" }) => {
  if (!motif || motif === "ninguno") return null;
  const pos = ["top-3 left-3", "top-3 right-3 -scale-x-100", "bottom-3 left-3 -scale-y-100", "bottom-3 right-3 -scale-100"];
  return (
    <div className="pointer-events-none absolute inset-0" style={{ color: "var(--accent)", opacity: 0.75 }} aria-hidden="true">
      {pos.map((p) => <Corner key={p} motif={motif} className={`absolute ${p} ${size}`} />)}
    </div>
  );
};
