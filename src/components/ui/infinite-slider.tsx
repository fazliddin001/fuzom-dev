"use client";


import React, { useState, useEffect } from 'react';
import { motion, useAnimationFrame, useMotionValue, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface InfiniteSliderProps {
  children: React.ReactNode;
  gap?: number;
  speed?: number;
  speedOnHover?: number;
  direction?: "horizontal" | "vertical";
  reverse?: boolean;
  className?: string;
}

export function InfiniteSlider({
  children,
  gap = 16,
  speed = 100,
  speedOnHover,
  direction = "horizontal",
  reverse = false,
  className,
}: InfiniteSliderProps) {
  const [contentWidth, setContentWidth] = React.useState(0);
  const [contentHeight, setContentHeight] = React.useState(0);
  const [isHovered, setIsHovered] = React.useState(false);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  React.useEffect(() => {
    if (contentRef.current) {
      const rect = contentRef.current.getBoundingClientRect();
      setContentWidth(rect.width);
      setContentHeight(rect.height);
    }
  }, [children]);

  const currentSpeed = isHovered && speedOnHover !== undefined ? speedOnHover : speed;

  useAnimationFrame((_, delta) => {
    const moveBy = (currentSpeed * delta) / 1000;
    const sign = reverse ? 1 : -1;

    if (direction === "horizontal") {
      const newX = x.get() + sign * moveBy;
      if (contentWidth > 0) {
        x.set(newX % contentWidth);
      }
    } else {
      const newY = y.get() + sign * moveBy;
      if (contentHeight > 0) {
        y.set(newY % contentHeight);
      }
    }
  });

  const translateX = useTransform(x, (v) =>
    direction === "horizontal" ? `${v}px` : "0px"
  );
  const translateY = useTransform(y, (v) =>
    direction === "vertical" ? `${v}px` : "0px"
  );

  const isHorizontal = direction === "horizontal";

  return (
    <div
      className={cn("overflow-hidden", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        style={{
          x: translateX,
          y: translateY,
          display: "flex",
          flexDirection: isHorizontal ? "row" : "column",
          gap: `${gap}px`,
          width: isHorizontal ? "max-content" : "100%",
        }}
      >
        <div
          ref={contentRef}
          style={{
            display: "flex",
            flexDirection: isHorizontal ? "row" : "column",
            gap: `${gap}px`,
            flexShrink: 0,
          }}
        >
          {children}
        </div>
        {/* Duplicate for seamless loop */}
        <div
          style={{
            display: "flex",
            flexDirection: isHorizontal ? "row" : "column",
            gap: `${gap}px`,
            flexShrink: 0,
          }}
          aria-hidden
        >
          {children}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: isHorizontal ? "row" : "column",
            gap: `${gap}px`,
            flexShrink: 0,
          }}
          aria-hidden
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
