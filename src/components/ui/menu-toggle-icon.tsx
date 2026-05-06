"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MenuToggleIconProps {
  isOpen: boolean;
  onClick?: () => void;
  className?: string;
  size?: number;
  color?: string;
}

export function MenuToggleIcon({
  isOpen,
  onClick,
  className,
  size = 24,
  color = "currentColor",
}: MenuToggleIconProps) {
  const strokeWidth = 1.5;
  const transition = { duration: 0.3, ease: [0.16, 1, 0.3, 1] };

  const topVariants = {
    closed: { rotate: 0, translateY: 0 },
    open: { rotate: 45, translateY: size * 0.29 },
  };

  const middleVariants = {
    closed: { opacity: 1, scaleX: 1 },
    open: { opacity: 0, scaleX: 0 },
  };

  const bottomVariants = {
    closed: { rotate: 0, translateY: 0 },
    open: { rotate: -45, translateY: -(size * 0.29) },
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B4FF] rounded-sm",
        className
      )}
      aria-label={isOpen ? "Close menu" : "Open menu"}
      aria-expanded={isOpen}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <motion.line
          x1={size * 0.17}
          y1={size * 0.33}
          x2={size * 0.83}
          y2={size * 0.33}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          variants={topVariants}
          animate={isOpen ? "open" : "closed"}
          transition={transition}
          style={{ originX: "50%", originY: "50%" }}
        />
        <motion.line
          x1={size * 0.17}
          y1={size * 0.5}
          x2={size * 0.83}
          y2={size * 0.5}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          variants={middleVariants}
          animate={isOpen ? "open" : "closed"}
          transition={transition}
        />
        <motion.line
          x1={size * 0.17}
          y1={size * 0.67}
          x2={size * 0.83}
          y2={size * 0.67}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          variants={bottomVariants}
          animate={isOpen ? "open" : "closed"}
          transition={transition}
          style={{ originX: "50%", originY: "50%" }}
        />
      </svg>
    </button>
  );
}
