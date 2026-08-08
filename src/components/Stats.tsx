"use client";

import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { stats } from "@/content/site";

// Logos for the scrolling marquee
const marqueeLogos = [
  "/logos/python.svg", "/logos/typescript.svg", "/logos/javascript.svg",
  "/logos/java.svg", "/logos/csharp.svg", "/logos/react.svg",
  "/logos/nextjs.svg", "/logos/postgresql.svg", "/logos/docker.svg",
  "/logos/fastapi.svg", "/logos/redis.svg", "/logos/aws.svg",
  "/logos/pytorch.svg", "/logos/dotnet.svg", "/logos/springboot.svg",
  "/logos/sql.svg", "/logos/langchain.svg", "/logos/huggingface.svg",
  "/logos/git.svg",
];

function AnimatedCounter({ target, inView }: { target: string; inView: boolean }) {
  const [display, setDisplay] = useState(target);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (!inView || hasAnimated) return;

    // Extract the numeric part from anywhere in the string
    // e.g., "5M+" -> 5, "$200K" -> 200, "4.0" -> 4.0, "74-node" -> 74, "100K+" -> 100
    const match = target.match(/([\d,.]+)/);
    if (!match) {
      setDisplay(target);
      return;
    }

    const numStr = match[1].replace(/,/g, "");
    const num = parseFloat(numStr);
    if (isNaN(num) || num === 0) {
      setDisplay(target);
      return;
    }

    // Find prefix and suffix around the number
    const numIndex = target.indexOf(match[1]);
    const prefix = target.slice(0, numIndex);
    const suffix = target.slice(numIndex + match[1].length);
    const isDecimal = match[1].includes(".");
    const hasCommas = match[1].includes(",");

    const duration = 1500;
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * num;

      let formatted: string;
      if (isDecimal) {
        formatted = current.toFixed(1);
      } else if (hasCommas) {
        formatted = Math.floor(current).toLocaleString();
      } else {
        formatted = Math.floor(current).toString();
      }

      setDisplay(prefix + formatted + suffix);

      if (progress >= 1) {
        clearInterval(interval);
        setDisplay(target);
        setHasAnimated(true);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [inView, target, hasAnimated]);

  return <>{display}</>;
}

export function Stats() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="py-32 px-6 overflow-hidden">
      <div className="mx-auto max-w-5xl">
        {/* Title */}
        <motion.h2
          className="mb-16 text-center font-serif text-text font-medium"
          style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          Some Of My Interesting Stats
        </motion.h2>

        {/* Stats grid — large numbers */}
        <div className="mb-20 flex flex-wrap items-center justify-center gap-x-16 gap-y-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="text-center"
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                delay: i * 0.08,
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
              }}
            >
              <span className="block font-serif text-4xl font-medium md:text-5xl">
                <span className="text-accent">
                  <AnimatedCounter target={stat.value} inView={inView} />
                </span>
              </span>
              <span className="mt-2 block text-base text-text-muted">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Scrolling logo marquee — two rows */}
        <div className="space-y-4">
          <MarqueeRow logos={marqueeLogos} direction="left" speed={30} />
          <MarqueeRow logos={[...marqueeLogos].reverse()} direction="right" speed={25} />
        </div>
      </div>
    </section>
  );
}

function MarqueeRow({
  logos,
  direction,
  speed,
}: {
  logos: string[];
  direction: "left" | "right";
  speed: number;
}) {
  // Duplicate for seamless loop
  const doubled = [...logos, ...logos];

  return (
    <div className="relative overflow-hidden">
      <div
        className="flex gap-4"
        style={{
          animation: `marquee-${direction} ${speed}s linear infinite`,
          width: "max-content",
        }}
      >
        {doubled.map((logo, i) => (
          <div
            key={`${logo}-${i}`}
            className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-[#1a1a1d] p-3 sm:h-20 sm:w-20"
          >
            <Image
              src={logo}
              alt=""
              width={48}
              height={48}
              className="h-full w-full object-contain"
            />
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes marquee-left {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes marquee-right {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
