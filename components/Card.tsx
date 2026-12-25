"use client";

import { motion } from "framer-motion";

interface Props {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  label?: string;
}

/** Glass panel with a staggered entrance and a lift on hover. */
export default function Card({ children, className = "", delay = 0, label }: Props) {
  return (
    <motion.section
      aria-label={label}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0, transition: { delay, duration: 0.45 } }}
      whileHover={{
        y: -5,
        boxShadow: "0 22px 44px -14px var(--shadow)",
        transition: { duration: 0.2 },
      }}
      className={`glass p-5 ${className}`}
    >
      {children}
    </motion.section>
  );
}
