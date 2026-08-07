"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { stats } from "@/content/site";

export function Stats() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="border-y border-border py-16 px-6">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-12 gap-y-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="text-center"
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{
              delay: i * 0.05,
              duration: 0.5,
              ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
            }}
          >
            <span className="block font-mono text-2xl font-medium text-text">
              {stat.value}
            </span>
            <span className="mt-1 block font-mono text-xs text-text-faint">
              {stat.label}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
