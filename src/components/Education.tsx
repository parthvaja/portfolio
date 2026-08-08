"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { education } from "@/content/site";

export function Education() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="education" ref={ref} className="py-24 px-6">
      <div className="mx-auto max-w-4xl">
        <motion.h2
          className="mb-12 font-serif text-text font-medium"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          Education
        </motion.h2>

        <div className="space-y-8">
          {education.map((d, i) => (
            <motion.div
              key={d.school}
              className="rounded-2xl border border-border bg-surface/30 p-6 transition-colors hover:border-accent/30"
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                delay: i * 0.1,
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
              }}
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-lg font-medium text-text">{d.school}</h3>
                  <p className="mt-1 text-sm text-text-muted">{d.degree}</p>
                </div>
                <div className="flex items-center gap-4 sm:text-right">
                  <span className="rounded-full bg-accent-soft px-3 py-1 font-mono text-sm font-medium text-accent">
                    {d.gpa} GPA
                  </span>
                  <span className="font-mono text-xs text-text-faint whitespace-nowrap">
                    {d.start} – {d.end}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
