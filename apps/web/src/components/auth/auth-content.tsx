"use client";

import { motion, useReducedMotion } from "motion/react";

type AuthContentProps = {
  className?: string;
  children: React.ReactNode;
};

export function AuthContent({ className, children }: AuthContentProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      data-slot="auth-content"
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      {children}
    </motion.div>
  );
}

export type { AuthContentProps };
