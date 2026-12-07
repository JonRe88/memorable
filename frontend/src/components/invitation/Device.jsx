import { Monitor, Smartphone } from "lucide-react";
import { Stage } from "./Stage";

export const DeviceToggle = ({ device, setDevice }) => (
  <div className="inline-flex p-1 rounded-full bg-white/5 border border-white/10" data-testid="device-toggle">
    {[["mobile", Smartphone, "Móvil"], ["desktop", Monitor, "Escritorio"]].map(([id, Icon, label]) => (
      <button key={id} type="button" data-testid={`device-${id}-btn`} onClick={() => setDevice(id)}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs transition-colors duration-300 ${device === id ? "bg-gold text-noir" : "text-zinc-300 hover:text-bone"}`}>
        <Icon size={13} /> {label}
      </button>
    ))}
  </div>
);

export const DeviceFrame = ({ device, config, event, playKey, preload }) => {
  if (device === "desktop") return (
    <div className="w-full max-w-5xl mx-auto rounded-xl overflow-hidden border border-white/10 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]" data-testid="desktop-frame">
      <div className="h-8 bg-raised flex items-center gap-1.5 px-3">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />)}<span className="ml-3 text-[11px] text-zinc-400 font-mono truncate">Vista previa · tu enlace se genera al pagar</span></div>
      <Stage config={config} event={event} wide playKey={playKey} preload={preload} className="h-[72vh] min-h-[480px]" />
    </div>
  );
  return (
    <div className="mx-auto w-[min(100%,380px)] p-2.5 rounded-[3rem] bg-[#1b1c22] border border-white/10 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]" data-testid="mobile-frame">
      <div className="relative rounded-[2.4rem] overflow-hidden">
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[60] w-24 h-6 rounded-full bg-black" />
        <Stage config={config} event={event} playKey={playKey} preload={preload} className="h-[720px] max-h-[78vh]" />
      </div>
    </div>
  );
};
