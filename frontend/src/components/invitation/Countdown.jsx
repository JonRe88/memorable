import { useEffect, useState } from "react";
import { eventDate } from "@/lib/event";

const calc = (ev) => {
  const diff = eventDate(ev).getTime() - Date.now();
  if (isNaN(diff) || diff <= 0) return null;
  return { Días: Math.floor(diff / 864e5), Horas: Math.floor(diff / 36e5) % 24, Min: Math.floor(diff / 6e4) % 60, Seg: Math.floor(diff / 1e3) % 60 };
};

export const Countdown = ({ event, compact = false }) => {
  const [left, setLeft] = useState(() => calc(event));
  useEffect(() => {
    setLeft(calc(event));
    const id = setInterval(() => setLeft(calc(event)), 1000);
    return () => clearInterval(id);
  }, [event]);
  if (!left) return <p data-testid="countdown-done" className="text-sm tracking-[0.3em] uppercase" style={{ color: "var(--accent)" }}>¡El gran día llegó!</p>;
  return (
    <div data-testid="invitation-countdown" className={`grid grid-cols-4 ${compact ? "gap-1.5" : "gap-2 sm:gap-3"}`}>
      {Object.entries(left).map(([k, v]) => (
        <div key={k} className="flex flex-col items-center py-2 rounded-lg" style={{ background: "color-mix(in srgb, var(--ink) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--accent) 25%, transparent)" }}>
          <span className={`${compact ? "text-xl" : "text-2xl sm:text-3xl"} tabular-nums leading-none`} style={{ fontFamily: "var(--fh)", color: "var(--ink)" }}>{String(v).padStart(2, "0")}</span>
          <span className="text-[10px] mt-1 tracking-[0.2em] uppercase" style={{ color: "var(--accent)" }}>{k}</span>
        </div>
      ))}
    </div>
  );
};
