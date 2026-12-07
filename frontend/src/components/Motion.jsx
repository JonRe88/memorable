import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

export const Reveal = ({ children, delay = 0, y = 28, className = "", ...rest }) => (
  <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, delay, ease }} {...rest}>
    {children}
  </motion.div>
);

const lineV = { hidden: { y: "110%" }, shown: (i) => ({ y: "0%", transition: { duration: 1.1, delay: i, ease } }) };

export const MaskLines = ({ lines, className = "", lineClass = "", delay = 0.15, inView = false }) => (
  <motion.span className={`block ${className}`} initial="hidden"
    {...(inView ? { whileInView: "shown", viewport: { once: true, amount: 0.1 } } : { animate: "shown" })}>
    {lines.map((l, i) => (
      <span key={i} className="block overflow-hidden pb-[0.08em]">
        <motion.span className={`block ${lineClass}`} variants={lineV} custom={delay + i * 0.12}>{l}</motion.span>
      </span>
    ))}
  </motion.span>
);

export const Eyebrow = ({ children, className = "" }) => (
  <p className={`font-mono text-[11px] uppercase tracking-[0.3em] text-gold ${className}`}>{children}</p>
);

export const Marquee = ({ items }) => (
  <div className="relative overflow-hidden border-y border-white/10 py-6 sm:py-8 bg-noir" data-testid="editorial-marquee">
    <div className="marquee-track flex w-max whitespace-nowrap">
      {[0, 1].map((k) => (
        <div key={k} className="flex items-center" aria-hidden={k === 1}>
          {items.map((it, i) => (
            <span key={i} className="flex items-center font-display italic text-3xl sm:text-5xl text-bone/90 px-6 sm:px-10">
              {it}<span className="ml-12 sm:ml-20 w-2 h-2 rotate-45 bg-gold inline-block" />
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);
