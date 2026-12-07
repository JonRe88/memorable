import { useEffect, useRef } from "react";

const rgb = (h = "#ffffff") => {
  const n = parseInt(h.replace("#", "").slice(0, 6), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const c = (k, a) => `rgba(${k[0]},${k[1]},${k[2]},${a})`;
const r = (a, b) => a + Math.random() * (b - a);
const many = (n, f) => Array.from({ length: n }, f);

const MAKERS = {
  aurora: () => ({
    draw(x, w, h, t, A, I) {
      [A, I, A].forEach((k, i) => {
        const px = w * (0.5 + 0.38 * Math.sin(t * 0.00018 * (i + 1) + i * 2));
        const py = h * (0.4 + 0.3 * Math.cos(t * 0.00022 * (i + 1) + i));
        const g = x.createRadialGradient(px, py, 0, px, py, Math.max(w, h) * 0.55);
        g.addColorStop(0, c(k, i === 1 ? 0.12 : 0.24));
        g.addColorStop(1, c(k, 0));
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      });
    },
  }),
  particles: (w, h) => {
    const d = many(80, () => ({ x: r(0, w), y: r(0, h), s: r(0.1, 0.45), z: r(0.4, 1.8), p: r(0, 6.3) }));
    return { draw(x, w2, h2, t, A) { d.forEach((p) => { p.y -= p.s; if (p.y < -4) { p.y = h2 + 4; p.x = r(0, w2); } x.fillStyle = c(A, 0.35 + 0.45 * Math.sin(t * 0.002 + p.p)); x.beginPath(); x.arc(p.x, p.y, p.z, 0, 6.3); x.fill(); }); } };
  },
  confetti: (w, h) => {
    const d = many(55, (_, i) => ({ x: r(0, w), y: r(-h, h), v: r(0.6, 1.6), a: r(0, 6.3), va: r(-0.05, 0.05), s: r(4, 9), k: i % 3 }));
    return { draw(x, w2, h2, t, A, I) { d.forEach((p) => { p.y += p.v; p.a += p.va; p.x += Math.sin(t * 0.001 + p.s) * 0.4; if (p.y > h2 + 10) { p.y = -10; p.x = r(0, w2); } x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, Math.cos(p.a * 2)); x.fillStyle = p.k === 1 ? c(I, 0.75) : c(A, 0.85); x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); } };
  },
  fireflies: (w, h) => {
    const d = many(26, () => ({ x: r(0, w), y: r(0, h), a: r(0, 6.3), s: r(0.2, 0.6), p: r(0, 6.3) }));
    return { draw(x, w2, h2, t, A) { d.forEach((f) => { f.a += r(-0.15, 0.15); f.x = (f.x + Math.cos(f.a) * f.s + w2) % w2; f.y = (f.y + Math.sin(f.a) * f.s + h2) % h2; const al = 0.25 + 0.5 * Math.abs(Math.sin(t * 0.0015 + f.p)); const g = x.createRadialGradient(f.x, f.y, 0, f.x, f.y, 14); g.addColorStop(0, c(A, al)); g.addColorStop(1, c(A, 0)); x.fillStyle = g; x.fillRect(f.x - 14, f.y - 14, 28, 28); }); } };
  },
  petals: (w, h) => {
    const d = many(28, () => ({ x: r(0, w), y: r(-h, h), v: r(0.4, 1.1), a: r(0, 6.3), s: r(5, 10) }));
    return { draw(x, w2, h2, t, A) { d.forEach((p) => { p.y += p.v; p.a += 0.01; p.x += Math.sin(t * 0.0008 + p.s) * 0.6; if (p.y > h2 + 12) { p.y = -12; p.x = r(0, w2); } x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = c(A, 0.55); x.beginPath(); x.ellipse(0, 0, p.s, p.s / 2.2, 0, 0, 6.3); x.fill(); x.restore(); }); } };
  },
  rain: (w, h) => {
    const stars = many(60, () => ({ x: r(0, w), y: r(0, h), z: r(0.3, 1.2) }));
    const d = many(9, () => ({ x: r(0, w * 1.5), y: r(-h, 0), v: r(4, 8), l: r(60, 140) }));
    return { draw(x, w2, h2, t, A, I) { stars.forEach((s) => { x.fillStyle = c(I, 0.35); x.fillRect(s.x, s.y, s.z, s.z); }); d.forEach((s) => { s.x -= s.v * 0.7; s.y += s.v; if (s.y > h2 + 50) { s.y = r(-h2, 0); s.x = r(w2 * 0.3, w2 * 1.4); } const g = x.createLinearGradient(s.x, s.y, s.x + s.l * 0.7, s.y - s.l); g.addColorStop(0, c(A, 0.9)); g.addColorStop(1, c(A, 0)); x.strokeStyle = g; x.lineWidth = 1.4; x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(s.x + s.l * 0.7, s.y - s.l); x.stroke(); }); } };
  },
  bokeh: (w, h) => {
    const d = many(20, (_, i) => ({ x: r(0, w), y: r(0, h), z: r(18, 70), vx: r(-0.15, 0.15), vy: r(-0.12, 0.12), k: i % 2, p: r(0, 6) }));
    return { draw(x, w2, h2, t, A, I) { d.forEach((b) => { b.x = (b.x + b.vx + w2) % w2; b.y = (b.y + b.vy + h2) % h2; const k = b.k ? I : A; const al = 0.08 + 0.06 * Math.sin(t * 0.001 + b.p); const g = x.createRadialGradient(b.x, b.y, b.z * 0.4, b.x, b.y, b.z); g.addColorStop(0, c(k, al)); g.addColorStop(1, c(k, 0)); x.fillStyle = g; x.beginPath(); x.arc(b.x, b.y, b.z, 0, 6.3); x.fill(); }); } };
  },
  shimmer: (w, h) => {
    const d = many(45, () => ({ x: r(0, w), y: r(0, h), v: r(0.3, 1), z: r(1, 3.2) }));
    return { draw(x, w2, h2, t, A) { for (let i = 0; i < 3; i++) { x.strokeStyle = c(A, 0.1); x.lineWidth = 1; x.beginPath(); for (let px = 0; px <= w2; px += 10) { const py = h2 * (0.3 + i * 0.22) + Math.sin(px * 0.01 + t * 0.001 + i) * 18; px ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } d.forEach((b) => { b.y -= b.v; b.x += Math.sin(t * 0.002 + b.z) * 0.3; if (b.y < -5) { b.y = h2 + 5; b.x = r(0, w2); } x.strokeStyle = c(A, 0.55); x.beginPath(); x.arc(b.x, b.y, b.z, 0, 6.3); x.stroke(); }); } };
  },
  ribbons: () => ({
    draw(x, w, h, t, A, I) {
      for (let i = 0; i < 3; i++) {
        for (let k = 0; k < 10; k++) {
          x.strokeStyle = c(i === 1 ? I : A, 0.22 - k * 0.018);
          x.lineWidth = 1;
          x.beginPath();
          for (let px = -10; px <= w + 10; px += 12) {
            const py = h * (0.28 + i * 0.22) + Math.sin(px * 0.005 + t * 0.0006 * (1 + i * 0.3) + i) * h * 0.08 + k * 3 * Math.cos(px * 0.004 + t * 0.0004);
            px < 0 ? x.moveTo(px, py) : x.lineTo(px, py);
          }
          x.stroke();
        }
      }
    },
  }),
  spotlight: (w, h) => {
    const s = { x: w / 2, y: h / 2 };
    const dust = many(40, () => ({ x: r(0, w), y: r(0, h), z: r(0.4, 1.4) }));
    return { draw(x, w2, h2, t, A, I, P) { const tx = P.active ? P.x : w2 / 2 + Math.cos(t * 0.0005) * w2 * 0.3; const ty = P.active ? P.y : h2 / 2 + Math.sin(t * 0.0007) * h2 * 0.25; s.x += (tx - s.x) * 0.06; s.y += (ty - s.y) * 0.06; const R = Math.max(w2, h2) * 0.45; const g = x.createRadialGradient(s.x, s.y, 0, s.x, s.y, R); g.addColorStop(0, c(A, 0.26)); g.addColorStop(1, c(A, 0)); x.fillStyle = g; x.fillRect(0, 0, w2, h2); dust.forEach((d) => { const dd = Math.hypot(d.x - s.x, d.y - s.y); if (dd < R) { x.fillStyle = c(I, 0.6 * (1 - dd / R)); x.fillRect(d.x, d.y, d.z, d.z); } }); } };
  },
};

export default function Effects({ type = "particles", accent = "#D4AF37", ink = "#ffffff" }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    const parent = cv?.parentElement;
    if (!cv || !parent) return undefined;
    const ctx = cv.getContext("2d");
    const A = rgb(accent);
    const I = rgb(ink);
    const P = { x: 0, y: 0, active: false };
    let w = 0, h = 0, fx = null, id = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = parent.clientWidth; h = parent.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fx = (MAKERS[type] || MAKERS.particles)(w, h);
    };
    const move = (e) => { const b = parent.getBoundingClientRect(); P.x = e.clientX - b.left; P.y = e.clientY - b.top; P.active = P.x > 0 && P.y > 0 && P.x < w && P.y < h; };
    const loop = (t) => { if (!document.hidden && w) { ctx.clearRect(0, 0, w, h); fx.draw(ctx, w, h, t, A, I, P); } id = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(size);
    ro.observe(parent);
    size();
    window.addEventListener("pointermove", move);
    id = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(id); ro.disconnect(); window.removeEventListener("pointermove", move); };
  }, [type, accent, ink]);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" data-testid="invitation-effect-canvas" />;
}
