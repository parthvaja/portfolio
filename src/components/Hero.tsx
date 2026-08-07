"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { profile } from "@/content/site";
import { LineageGraph } from "./LineageGraph";

const accentWords = ["Data.", "ML.", "Systems.", "Backend."];
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const SCRAMBLE_DURATION = 600; // ms total for the scramble-to-reveal
const SCRAMBLE_FPS = 50; // ms per frame
const HOLD_DURATION = 2200; // ms to hold the revealed word

function randomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)];
}

const reveal = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

function useScrambleText(words: string[]) {
  const [display, setDisplay] = useState(words[0]);
  const [wordIndex, setWordIndex] = useState(0);

  const scrambleTo = useCallback((target: string) => {
    const len = target.length;
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / SCRAMBLE_DURATION, 1);
      // Reveal characters left-to-right as progress increases
      const revealedCount = Math.floor(progress * len);

      let result = "";
      for (let i = 0; i < len; i++) {
        if (i < revealedCount) {
          result += target[i];
        } else {
          result += randomChar();
        }
      }
      setDisplay(result);

      if (progress >= 1) {
        clearInterval(interval);
        setDisplay(target);
      }
    }, SCRAMBLE_FPS);

    return interval;
  }, []);

  useEffect(() => {
    // Initial scramble on mount
    const firstScramble = scrambleTo(words[0]);

    const cycle = setInterval(() => {
      setWordIndex((prev) => {
        const next = (prev + 1) % words.length;
        scrambleTo(words[next]);
        return next;
      });
    }, HOLD_DURATION + SCRAMBLE_DURATION);

    return () => {
      clearInterval(firstScramble);
      clearInterval(cycle);
    };
  }, [words, scrambleTo]);

  return { display, wordIndex };
}

export function Hero() {
  const { display } = useScrambleText(accentWords);

  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6"
    >
      {/* Interactive lineage graph — the centerpiece */}
      <div className="absolute inset-0 z-0 opacity-60">
        <LineageGraph />
      </div>

      {/* Subtle gradient overlay so text remains readable */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-bg/30 via-transparent to-bg/60" />

      {/* Content overlay */}
      <div className="relative z-[2] mx-auto max-w-3xl text-center">
        {/* Scrambling accent word */}
        <motion.div
          className="mb-2"
          variants={reveal}
          initial="hidden"
          animate="visible"
          custom={0}
        >
          <span
            className="inline-block font-serif italic text-accent"
            style={{
              fontSize: "clamp(3rem, 7vw, 6rem)",
              fontVariantLigatures: "none",
            }}
          >
            {display}
          </span>
        </motion.div>

        {/* Fixed role line */}
        <motion.h1
          className="font-serif text-text"
          style={{ fontSize: "clamp(3rem, 7vw, 6rem)" }}
          variants={reveal}
          initial="hidden"
          animate="visible"
          custom={1}
        >
          Engineer.
        </motion.h1>

        {/* Tagline */}
        <motion.p
          className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-text-muted"
          style={{ lineHeight: 1.7 }}
          variants={reveal}
          initial="hidden"
          animate="visible"
          custom={2}
        >
          {profile.bio}
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="mt-8 flex items-center justify-center gap-4"
          variants={reveal}
          initial="hidden"
          animate="visible"
          custom={3}
        >
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Connect
            <kbd className="rounded bg-white/20 px-1.5 py-0.5 text-xs font-mono">
              &#x2318;
            </kbd>
          </a>
          <a
            href="#projects"
            className="inline-flex items-center gap-1 rounded-full border border-border px-6 py-3 text-sm font-medium text-text transition-colors hover:border-accent hover:text-accent"
          >
            See Work
            <span aria-hidden="true">&rarr;</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
