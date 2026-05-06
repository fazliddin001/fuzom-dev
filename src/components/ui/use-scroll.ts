"use client";

import { useState, useEffect, useCallback } from "react";

interface ScrollState {
  scrollY: number;
  scrollX: number;
  scrollDirection: "up" | "down" | null;
  isScrolled: boolean;
  isAtTop: boolean;
  isAtBottom: boolean;
}

interface UseScrollOptions {
  threshold?: number;
  target?: React.RefObject<HTMLElement | null>;
}

export function useScroll(options: UseScrollOptions = {}): ScrollState {
  const { threshold = 10 } = options;

  const [state, setState] = useState<ScrollState>({
    scrollY: 0,
    scrollX: 0,
    scrollDirection: null,
    isScrolled: false,
    isAtTop: true,
    isAtBottom: false,
  });

  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    const scrollX = window.scrollX;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;

    setState((prev) => ({
      scrollY,
      scrollX,
      scrollDirection:
        scrollY > prev.scrollY + 2
          ? "down"
          : scrollY < prev.scrollY - 2
            ? "up"
            : prev.scrollDirection,
      isScrolled: scrollY > threshold,
      isAtTop: scrollY <= 0,
      isAtBottom: scrollY >= maxScroll - 2,
    }));
  }, [threshold]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  return state;
}
