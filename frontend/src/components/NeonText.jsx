import { motion } from "framer-motion";

export default function NeonText({ children, color = "#F472B6", className = "", style = {} }) {
  return (
    <motion.span
      className={className}
      style={{
        color,
        textShadow: `0 0 8px ${color}, 0 0 20px ${color}, 0 0 42px ${color}`,
        ...style,
      }}
      animate={{
        textShadow: [
          `0 0 6px ${color}, 0 0 14px ${color}, 0 0 28px ${color}`,
          `0 0 10px ${color}, 0 0 24px ${color}, 0 0 50px ${color}`,
          `0 0 6px ${color}, 0 0 14px ${color}, 0 0 28px ${color}`,
        ],
        opacity: [1, 0.92, 1],
      }}
      transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.span>
  );
}
