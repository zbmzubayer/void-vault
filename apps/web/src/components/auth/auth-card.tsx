"use client";

import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

export function AuthCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "rounded-2xl border border-border bg-card/80 p-6 shadow-xl backdrop-blur",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
