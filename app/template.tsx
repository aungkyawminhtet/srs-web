"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";

export default function RootTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isPortal =
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/instructor");

  if (isPortal) {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Subtle top sky-blue glide bar during route change */}
      <motion.div
        key={`bar-${pathname}`}
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{
          scaleX: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
          opacity: { duration: 0.25, delay: 0.28, ease: "easeOut" },
        }}
        style={{ transformOrigin: "0% 50%" }}
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-sky-400 via-sky-500 to-blue-600 z-[100] pointer-events-none"
      />

      {/* Gentle glide without ever blanking the screen to opacity 0 */}
      <motion.div
        key={pathname}
        initial={{ opacity: 0.92, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 flex flex-col"
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
