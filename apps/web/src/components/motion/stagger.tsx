"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";

type StaggerContainerProps = {
  staggerDelay?: number;
  delayChildren?: number;
  className?: string;
  children: React.ReactNode;
};

type StaggerItemProps = {
  className?: string;
  children: React.ReactNode;
};

const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] },
  },
};

function StaggerContainer({
  staggerDelay = 0.08,
  delayChildren = 0,
  className,
  children,
}: StaggerContainerProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <div data-slot="stagger-container" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-slot="stagger-container"
      className={className}
      initial="hidden"
      viewport={{ once: true, margin: "-80px" }}
      whileInView="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: staggerDelay, delayChildren } },
      }}
    >
      {children}
    </motion.div>
  );
}

function StaggerItem({ className, children }: StaggerItemProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <div data-slot="stagger-item" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div data-slot="stagger-item" className={className} variants={staggerItemVariants}>
      {children}
    </motion.div>
  );
}

export type { StaggerContainerProps, StaggerItemProps };
export { StaggerContainer, StaggerItem, staggerItemVariants };
