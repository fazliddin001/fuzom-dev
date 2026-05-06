"use client";


import React, { useState } from 'react';
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useScroll } from "@/components/ui/use-scroll";
import { MenuToggleIcon } from "@/components/ui/menu-toggle-icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
}

interface Header1Props {
  logo?: React.ReactNode;
  navItems?: NavItem[];
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
}

const defaultNavItems: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Journey", href: "/developer-journey" },
  { label: "Experiments", href: "/experiments" },
  { label: "Contact", href: "/contact" },
];

export function Header1({
  logo,
  navItems = defaultNavItems,
  ctaLabel = "AI Assistant",
  ctaHref = "#ai",
  className,
}: Header1Props) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { isScrolled } = useScroll({ threshold: 20 });

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-[rgba(5,7,15,0.92)] backdrop-blur-md border-b border-[rgba(0,180,255,0.08)] shadow-[0_4px_24px_rgba(0,0,0,0.4)]"
          : "bg-transparent",
        className
      )}
    >
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          {logo ?? (
            <span className="font-mono text-sm font-bold text-[#00B4FF] group-hover:text-[#60CFFF] transition-colors">
              fazliddin<span className="text-[#4A6080]">.dev</span>
            </span>
          )}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 text-sm font-mono text-[#8BA5C8] hover:text-[#00B4FF] transition-colors duration-200 rounded-md hover:bg-[rgba(0,180,255,0.06)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Button asChild size="sm" className="hidden md:inline-flex">
            <Link href={ctaHref}>{ctaLabel}</Link>
          </Button>
          <div className="md:hidden text-[#8BA5C8]">
            <MenuToggleIcon
              isOpen={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              color="#8BA5C8"
            />
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden bg-[rgba(5,7,15,0.97)] border-b border-[rgba(0,180,255,0.08)]"
          >
            <nav className="flex flex-col px-6 py-4 gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-3 text-sm font-mono text-[#8BA5C8] hover:text-[#00B4FF] transition-colors border-b border-[rgba(0,180,255,0.06)] last:border-0"
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-3">
                <Button asChild size="sm" className="w-full">
                  <Link href={ctaHref} onClick={() => setMobileOpen(false)}>
                    {ctaLabel}
                  </Link>
                </Button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
