"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Terminal, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoCloud3 } from "@/components/ui/logo-cloud-3";
import { cn } from "@/lib/utils";

interface Hero1Props {
  badge?: string;
  headline?: string;
  subheadline?: string;
  description?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  showLogoCloud?: boolean;
  logoCloudTitle?: string;
  className?: string;
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1], delay },
  }),
};

export function Hero1({
  badge = "// developer · builder · experimenter",
  headline = "Fazliddin",
  subheadline = "Developer Platform",
  description = "A premium interactive developer system — exploring code, building experiments, and documenting the journey from curiosity to craft.",
  primaryCta = { label: "Explore Projects", href: "/projects" },
  secondaryCta = { label: "Developer Journey", href: "/developer-journey" },
  showLogoCloud = true,
  logoCloudTitle = "TECH STACK",
  className,
}: Hero1Props) {
  return (
    <section
      className={cn(
        "relative min-h-screen flex flex-col items-center justify-center px-6 pt-24 pb-16 overflow-hidden",
        className
      )}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden
      >
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[rgba(0,180,255,0.04)] blur-[120px]" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] rounded-full bg-[rgba(0,102,255,0.05)] blur-[80px]" />
      </div>

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,180,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,180,255,1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
        aria-hidden
      />

      <div className="relative z-10 max-w-[800px] mx-auto text-center">
        {/* Badge */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0}
          className="inline-flex items-center gap-2 mb-8"
        >
          <span className="section-tag">
            <Terminal className="w-3 h-3" />
            {badge}
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.1}
          className="text-display mb-2"
        >
          <span className="gradient-text">{headline}</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="font-mono text-lg text-[#4A6080] tracking-widest uppercase mb-8"
        >
          {subheadline}
        </motion.p>

        {/* Description */}
        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.3}
          className="text-body text-[#8BA5C8] max-w-[560px] mx-auto mb-10 leading-relaxed"
        >
          {description}
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.4}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Button asChild size="lg">
            <Link href={primaryCta.href} className="group">
              {primaryCta.label}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href={secondaryCta.href}>
              <Zap className="w-4 h-4" />
              {secondaryCta.label}
            </Link>
          </Button>
        </motion.div>

        {/* Stats row */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.5}
          className="flex items-center justify-center gap-8 mb-16 flex-wrap"
        >
          {[
            { value: "12+", label: "Projects" },
            { value: "30+", label: "Experiments" },
            { value: "3+", label: "Years Learning" },
            { value: "10+", label: "Languages" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-mono text-2xl font-bold text-[#00B4FF]">
                {stat.value}
              </div>
              <div className="font-mono text-xs text-[#4A6080] tracking-widest uppercase mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Logo Cloud */}
        {showLogoCloud && (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.6}
          >
            <LogoCloud3 title={logoCloudTitle} speed={50} />
          </motion.div>
        )}
      </div>
    </section>
  );
}
