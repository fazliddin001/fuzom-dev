"use client";

import * as React from "react";
import { InfiniteSlider } from "@/components/ui/infinite-slider";
import { cn } from "@/lib/utils";

interface LogoItem {
  name: string;
  logo?: React.ReactNode;
  icon?: string;
}

interface LogoCloud3Props {
  title?: string;
  logos?: LogoItem[];
  speed?: number;
  className?: string;
}

const defaultLogos: LogoItem[] = [
  { name: "React", icon: "⚛" },
  { name: "Next.js", icon: "▲" },
  { name: "TypeScript", icon: "TS" },
  { name: "Tailwind CSS", icon: "🌊" },
  { name: "Node.js", icon: "⬡" },
  { name: "Supabase", icon: "⚡" },
  { name: "OpenAI", icon: "◎" },
  { name: "Git", icon: "⑂" },
  { name: "Figma", icon: "◈" },
  { name: "Vercel", icon: "△" },
];

function LogoChip({ item }: { item: LogoItem }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[rgba(0,180,255,0.12)] bg-[rgba(8,12,24,0.6)] text-[#8BA5C8] hover:border-[rgba(0,180,255,0.3)] hover:text-[#00B4FF] transition-all duration-200 whitespace-nowrap select-none">
      {item.logo ? (
        <span className="flex items-center justify-center w-5 h-5">
          {item.logo}
        </span>
      ) : item.icon ? (
        <span className="font-mono text-xs text-[#00B4FF] opacity-70 w-5 text-center">
          {item.icon}
        </span>
      ) : null}
      <span className="font-mono text-xs font-medium tracking-wide">
        {item.name}
      </span>
    </div>
  );
}

export function LogoCloud3({
  title,
  logos = defaultLogos,
  speed = 60,
  className,
}: LogoCloud3Props) {
  return (
    <div className={cn("w-full", className)}>
      {title && (
        <p className="text-center text-xs font-mono tracking-widest text-[#4A6080] uppercase mb-6">
          {title}
        </p>
      )}
      <div className="relative">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-r from-[#05070F] to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-l from-[#05070F] to-transparent pointer-events-none" />
        <InfiniteSlider gap={12} speed={speed}>
          {logos.map((item, i) => (
            <LogoChip key={i} item={item} />
          ))}
        </InfiniteSlider>
      </div>
    </div>
  );
}
