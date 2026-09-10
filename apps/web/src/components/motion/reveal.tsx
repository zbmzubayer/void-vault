"use client";

import { motion, useReducedMotion } from "motion/react";

type RevealDirection = "up" | "fade" | "left" | "right";

type RevealProps = {
  delay?: number;
  direction?: RevealDirection;
  className?: string;
  children: React.ReactNode;
};

const directionOffsets: Record<RevealDirection, { x?: number; y?: number }> = {
  up: { y: 24 },
  fade: {},
  left: { x: -24 },
  right: { x: 24 },
};

function Reveal({ delay = 0, direction = "up", className, children }: RevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <div data-slot="reveal" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-slot="reveal"
      className={className}
      initial={{ opacity: 0, ...directionOffsets[direction] }}
      transition={{ duration: 0.6, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      viewport={{ once: true, margin: "-80px" }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
    >
      {children}
    </motion.div>
  );
}

export type { RevealDirection, RevealProps };
export { Reveal };
