"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { profile, availability } from "@/content/site";
import { LineageGraph } from "./LineageGraph";

const accentWords = ["Data.", "ML.", "Systems.", "Backend."];
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

const bottomTexts = [
  `Parth is finishing an <b>MS in Data Science</b> at UMBC with a <b>4.0 GPA</b>.`,
  `Open to <b>Fall 2026 internships</b> and <b>2027 new-grad roles</b>. F-1, CPT/OPT eligible.`,
  `${availability.focus}`,
];

// Settle delay — lets the background gradient render before content fades in
const SETTLE = 0.7;

function useScrambleText(words: string[], speed = 100, pause = 1000) {
  const [display, setDisplay] = useState(words[0]);

  const scrambleTo = useCallback((target: string) => {
    let iteration = 0;
    const maxIterations = target.length;

    const interval = setInterval(() => {
      setDisplay(
        target
          .split("")
          .map((char, i) =>
            i < iteration ? char : CHARS[Math.floor(Math.random() * CHARS.length)]
          )
          .join("")
      );
      iteration += 1;
      if (iteration > maxIterations) {
        clearInterval(interval);
        setDisplay(target);
      }
    }, speed / 2);
  }, [speed]);

  useEffect(() => {
    let wordIndex = 0;
    const cycle = () => {
      wordIndex = (wordIndex + 1) % words.length;
      scrambleTo(words[wordIndex]);
    };
    const timer = setInterval(cycle, pause + speed * 3);
    return () => clearInterval(timer);
  }, [words, speed, pause, scrambleTo]);

  return display;
}

export function Hero() {
  const display = useScrambleText(accentWords, 100, 1200);
  const [showGraph, setShowGraph] = useState(false);
  const [bottomIdx, setBottomIdx] = useState(0);
  const [introDone, setIntroDone] = useState(false);

  // Staggered reveal — graph first, then content
  useEffect(() => {
    const t1 = setTimeout(() => setShowGraph(true), SETTLE * 1000);
    const t2 = setTimeout(() => setIntroDone(true), (SETTLE + 1.2) * 1000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // Rotate bottom text after intro
  useEffect(() => {
    if (!introDone) return;
    const interval = setInterval(() => {
      setBottomIdx(prev => (prev + 1) % bottomTexts.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [introDone]);

  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 z-0 hero-gradient">
        <div className="absolute inset-0 hero-petals opacity-30" />
      </div>

      {/* Interactive lineage graph — fades in */}
      <motion.div
        className="relative z-[1] mx-auto w-full max-w-2xl pointer-events-auto"
        style={{ height: "380px", marginTop: "48px" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: showGraph ? 1 : 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <LineageGraph />
      </motion.div>

      {/* Content — staggered fade-in */}
      <div className="relative z-[2] text-center pointer-events-none">
        {/* Scramble text + Developer line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: SETTLE, duration: 0.6, ease: "easeOut" }}
        >
          <span
            className="inline-block font-serif italic text-accent"
            style={{
              fontSize: "clamp(2.5rem, 6vw, 5rem)",
              fontVariantLigatures: "none",
            }}
          >
            {display}
          </span>
          <h1
            className="font-serif text-text font-medium"
            style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)" }}
          >
            Engineer.
          </h1>
        </motion.div>

        {/* Bio text */}
        <motion.p
          className="mx-auto mt-6 max-w-2xl px-6 text-base leading-relaxed text-text-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: SETTLE + 0.2, duration: 0.6, ease: "easeOut" }}
        >
          {profile.bio}
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="mt-8 flex items-center justify-center gap-4 pointer-events-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: SETTLE + 0.5, duration: 0.4, ease: "easeOut" }}
        >
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full bg-text px-7 py-3.5 text-sm font-medium text-bg transition-opacity hover:opacity-90"
          >
            Connect
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </a>
          <a
            href="#projects"
            className="inline-flex items-center gap-2 rounded-full border-2 border-text px-7 py-3.5 text-sm font-medium text-text transition-colors hover:bg-text hover:text-bg"
          >
            See Work
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        </motion.div>

        {/* Rotating bottom text — like the reference */}
        <AnimatePresence mode="wait">
          <motion.p
            key={bottomIdx}
            className="mx-auto mt-8 max-w-xl px-6 text-sm text-text-faint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              introDone
                ? { duration: 0.5 }
                : { delay: SETTLE + 0.7, duration: 0.6, ease: "easeOut" }
            }
            dangerouslySetInnerHTML={{ __html: bottomTexts[bottomIdx] }}
          />
        </AnimatePresence>
      </div>

      <div className="h-12" />
    </section>
  );
}
