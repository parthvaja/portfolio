"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "./ThemeProvider";

const navItems = [
  { label: "About", href: "#hero" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Terminal", href: "#terminal", badge: "NEW" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      className="fixed top-4 left-1/2 z-50 -translate-x-1/2"
      layout
    >
      <motion.nav
        className="flex items-center gap-1 rounded-full border border-border bg-surface/80 px-4 py-2 backdrop-blur-md"
        layout
      >
        {/* Logo */}
        <a
          href="#hero"
          className="font-serif text-lg text-text whitespace-nowrap"
        >
          Parth Vaja.
        </a>

        {/* Nav links — expand on scroll */}
        <motion.div
          className="flex items-center gap-1 overflow-hidden"
          initial={false}
          animate={{
            width: scrolled ? "auto" : 0,
            opacity: scrolled ? 1 : 0,
          }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="mx-2 h-4 w-px bg-border" />
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm text-text-muted transition-colors hover:text-text hover:bg-accent-soft whitespace-nowrap"
            >
              {item.label}
              {item.badge && (
                <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-medium leading-none text-white">
                  {item.badge}
                </span>
              )}
            </a>
          ))}
        </motion.div>

        {/* Spacer */}
        <span className="mx-2 h-4 w-px bg-border" />

        {/* Theme toggle */}
        <button
          onClick={toggle}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition-colors hover:text-text hover:bg-accent-soft"
        >
          {theme === "dark" ? (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
      </motion.nav>
    </motion.header>
  );
}
