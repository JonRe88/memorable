import { motion } from "framer-motion";
import NeonText from "./NeonText";

function hexToRgba(hex, a = 0.25) {
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function ParticlesLayer({ color }) {
  const dots = Array.from({ length: 28 });
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {dots.map((_, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{
            width: 3 + (i % 4),
            height: 3 + (i % 4),
            background: color,
            boxShadow: `0 0 10px ${color}`,
            left: `${(i * 37) % 100}%`,
            top: `${(i * 53) % 100}%`,
            opacity: 0.4,
          }}
          animate={{ y: [0, -40, 0], opacity: [0.2, 0.9, 0.2] }}
          transition={{ duration: 6 + (i % 5), repeat: Infinity, delay: i * 0.1 }}
        />
      ))}
    </div>
  );
}

function AuroraLayer({ c1, c2 }) {
  return (
    <>
      <motion.div
        className="pointer-events-none absolute -top-1/3 -left-1/4 h-[80%] w-[80%] rounded-full blur-3xl"
        style={{ background: hexToRgba(c1, 0.35) }}
        animate={{ x: [0, 40, -20, 0], y: [0, 30, -10, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-1/4 -right-1/4 h-[70%] w-[70%] rounded-full blur-3xl"
        style={{ background: hexToRgba(c2, 0.3) }}
        animate={{ x: [0, -30, 20, 0], y: [0, -20, 20, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
    </>
  );
}

function SparkleLayer({ color }) {
  const sparkles = Array.from({ length: 14 });
  return (
    <div className="pointer-events-none absolute inset-0">
      {sparkles.map((_, i) => (
        <motion.span
          key={i}
          className="absolute"
          style={{
            left: `${(i * 71) % 100}%`,
            top: `${(i * 41) % 100}%`,
            color,
            fontSize: 10 + (i % 3) * 4,
          }}
          animate={{ opacity: [0, 1, 0], scale: [0.6, 1.1, 0.6], rotate: [0, 90, 180] }}
          transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.25 }}
        >
          ✦
        </motion.span>
      ))}
    </div>
  );
}

function formatDate(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  } catch {
    return iso;
  }
}

export default function InvitationRenderer({ data, interactive = false, scale = 1 }) {
  const {
    title, subtitle, host_names, event_date, event_time, venue, address, message, dress_code,
    primary_color, secondary_color, accent_color, bg_color, font_heading, font_body, effect, layout,
  } = data;

  const headingStyle = { fontFamily: `'${font_heading}', serif`, color: primary_color };
  const bodyStyle = { fontFamily: `'${font_body}', sans-serif`, color: "#E7E5E4" };

  const frame = (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ background: bg_color }}
    >
      {effect === "particles" && <ParticlesLayer color={primary_color} />}
      {effect === "aurora" && <AuroraLayer c1={primary_color} c2={secondary_color} />}
      {effect === "sparkle" && <SparkleLayer color={primary_color} />}

      {/* Grain / subtle vignette */}
      <div className="pointer-events-none absolute inset-0" style={{
        background: `radial-gradient(ellipse at center, transparent 50%, ${hexToRgba(bg_color, 0.9)} 100%)`,
      }} />

      {/* Content */}
      <div className={`relative z-10 flex h-full w-full ${layout === "split" ? "flex-row" : "flex-col"} items-center justify-center p-10 md:p-16 text-center`}>
        {layout === "poster" && (
          <div className="absolute inset-6 border" style={{ borderColor: hexToRgba(primary_color, 0.5) }} />
        )}
        <div className={`${layout === "split" ? "max-w-md text-left" : "max-w-2xl"} space-y-6`}>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-[11px] uppercase tracking-[0.5em]"
              style={{ color: secondary_color }}
            >
              {subtitle}
            </motion.p>
          )}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="text-5xl md:text-7xl font-light leading-[1.05] tracking-tight"
            style={headingStyle}
          >
            {effect === "neon" ? <NeonText color={primary_color}>{title}</NeonText> : title}
          </motion.h1>
          {host_names && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="text-sm uppercase tracking-[0.3em]"
              style={{ color: secondary_color }}
            >
              {host_names}
            </motion.p>
          )}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="mx-auto h-px w-20"
            style={{ background: primary_color }}
          />
          {event_date && (
            <div className="space-y-1" style={bodyStyle}>
              <p className="text-lg md:text-xl">{formatDate(event_date)}</p>
              {event_time && <p className="text-sm tracking-widest" style={{ color: secondary_color }}>{event_time}</p>}
            </div>
          )}
          {venue && (
            <div style={bodyStyle} className="space-y-1">
              <p className="text-base md:text-lg">{venue}</p>
              {address && <p className="text-xs opacity-70">{address}</p>}
            </div>
          )}
          {message && (
            <p style={bodyStyle} className="mx-auto max-w-md text-sm italic opacity-80">
              {message}
            </p>
          )}
          {dress_code && (
            <p className="text-[11px] uppercase tracking-[0.4em]" style={{ color: accent_color }}>
              Código: {dress_code}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="mx-auto"
      style={{
        aspectRatio: "9 / 16",
        maxWidth: 540,
        width: "100%",
        transform: `scale(${scale})`,
        transformOrigin: "top center",
      }}
    >
      {frame}
    </div>
  );
}
