"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "./ThemeProvider";
import { useHandsfree } from "./HandsfreeProvider";

const navItems = [
  { label: "About", href: "#hero" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Terminal", href: "#projects" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { isEnabled: cameraEnabled, requestEnable } = useHandsfree();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      {/* Top bar: logo left, controls right */}
      <div className="flex items-center justify-between px-4 pt-4 pointer-events-auto">
        {/* Left: pill with hamburger + name */}
        <motion.nav
          className="flex items-center gap-1 rounded-full border border-border bg-surface/80 px-5 py-2.5 backdrop-blur-md shadow-sm"
          layout
        >
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition-colors hover:text-text hover:bg-accent-soft mr-1"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <a
            href="#hero"
            className="font-serif text-lg text-text whitespace-nowrap font-medium"
          >
            Parth Vaja.
          </a>
        </motion.nav>

        {/* Right: webcam + theme toggle */}
        <div className="flex items-center gap-2">
          <button
            aria-label={cameraEnabled ? "Disable camera" : "Enable camera control"}
            onClick={requestEnable}
            className={`flex h-10 w-10 items-center justify-center rounded-full border border-border backdrop-blur-md shadow-sm transition-colors ${
              cameraEnabled
                ? "bg-accent text-white border-accent"
                : "bg-surface/80 text-text-muted hover:text-text"
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 7l-7 5 7 5V7z" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </button>
          <button
            onClick={toggle}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface/80 backdrop-blur-md text-text-muted transition-colors hover:text-text shadow-sm"
          >
            {theme === "dark" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Expanded tab bar — appears on scroll, centered */}
      <AnimatePresence>
        {scrolled && (
          <motion.div
            className="flex justify-center mt-2 pointer-events-auto"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-1 rounded-full border border-border bg-surface/80 px-2 py-1.5 backdrop-blur-md shadow-sm">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm text-text-muted transition-colors hover:text-text hover:bg-accent-soft whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile menu dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mx-4 mt-2 flex flex-col gap-1 rounded-2xl border border-border bg-surface/95 px-3 py-3 backdrop-blur-md pointer-events-auto shadow-lg"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-text-muted transition-colors hover:text-text hover:bg-accent-soft"
              >
                {item.label}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
