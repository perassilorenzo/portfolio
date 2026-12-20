"use client";

import { motion } from "framer-motion";

export interface AnimatedTitleProps {
  open?: boolean;
  title?: string;
  subtitle?: string;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function AnimatedTitleFM({
  open = true,
  title = "QUESTA E’ UNA LANDING PAGE",
  subtitle = "Un solo obiettivo. Una sola azione.",
}: AnimatedTitleProps) {
  return (
    <motion.div
      initial={false}
      animate={open ? "open" : "closed"}
      style={{ textAlign: "center", padding: "0 24px", position: "relative", zIndex: 2 }}
    >
      <motion.p
        variants={{
          closed: { opacity: 0, y: 16, filter: "blur(8px)" },
          open: { opacity: 1, y: 0, filter: "blur(0px)" },
        }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.35 }}
        style={{
          margin: "0 0 18px",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          fontSize: "12px",
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: "rgba(245,236,228,0.72)",
        }}
      >
        Perassi Lorenzo
      </motion.p>

      <motion.h1
        variants={{
          closed: { opacity: 0, y: 28, filter: "blur(10px)" },
          open: { opacity: 1, y: 0, filter: "blur(0px)" },
        }}
        transition={{ duration: 1.4, ease: EASE, delay: 0.15 }}
        style={{
          margin: 0,
          fontFamily: "Impact, 'Arial Black', 'Oswald', sans-serif",
          fontSize: "clamp(2.8rem, 9vw, 7.5rem)",
          lineHeight: 0.9,
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
          color: "#F5ECE4",
          maxWidth: "1100px",
        }}
      >
        {title}
      </motion.h1>

      <motion.p
        variants={{
          closed: { opacity: 0, y: 18, filter: "blur(8px)" },
          open: { opacity: 1, y: 0, filter: "blur(0px)" },
        }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.55 }}
        style={{
          margin: "28px auto 0",
          maxWidth: "640px",
          fontFamily: "Inter, system-ui, -apple-system, sans-serif",
          fontSize: "clamp(1rem, 1.8vw, 1.15rem)",
          lineHeight: 1.75,
          color: "rgba(245,236,228,0.78)",
        }}
      >
        {subtitle}
      </motion.p>

      <motion.div
        variants={{
          closed: { opacity: 0, y: 16 },
          open: { opacity: 1, y: 0 },
        }}
        transition={{ duration: 1, ease: EASE, delay: 0.85 }}
        style={{ marginTop: "36px" }}
      >
        <a
          href="https://calendly.com/TUO_LINK"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "12px",
            padding: "16px 28px",
            background: "#FC6A0A",
            color: "#1a1a1a",
            textDecoration: "none",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
            fontSize: "0.82rem",
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            border: "1px solid #FC6A0A",
          }}
        >
          Prenota una call gratuita <span aria-hidden="true">↗</span>
        </a>
      </motion.div>
    </motion.div>
  );
}
