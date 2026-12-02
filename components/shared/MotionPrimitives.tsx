"use client";

import React from "react";
import { motion, type Variants } from "framer-motion";

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: SMOOTH_EASE },
  },
};

export function FadeInUp({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.4, delay, ease: SMOOTH_EASE }}
      style={{ willChange: "transform, opacity" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={staggerItemVariants}
      style={{ willChange: "transform, opacity" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Pure radial-gradient soft sky glow (zero CSS filter blur repaint cost -> locked 60fps)
 */
export function SoftSkyGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden -z-10"
    >
      <div
        className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full opacity-75 dark:opacity-25"
        style={{
          background:
            "radial-gradient(circle, rgba(125, 211, 252, 0.42) 0%, rgba(186, 230, 253, 0.14) 45%, transparent 72%)",
        }}
      />
      <div
        className="absolute top-0 -right-28 w-[560px] h-[560px] rounded-full opacity-70 dark:opacity-20"
        style={{
          background:
            "radial-gradient(circle, rgba(147, 197, 253, 0.36) 0%, rgba(186, 230, 253, 0.12) 48%, transparent 74%)",
        }}
      />
    </div>
  );
}
