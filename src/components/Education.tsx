"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { education } from "@/content/site";

export function Education() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="education" ref={ref} className="py-24 px-6">
      <div className="mx-auto max-w-3xl">
        <motion.h2
          className="mb-8 font-serif text-text"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          Education
        </motion.h2>

        <div className="space-y-4">
          {education.map((d, i) => (
            <motion.div
              key={d.school}
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                delay: i * 0.1,
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
              }}
            >
              <span className="text-base font-medium text-text">{d.school}</span>
              <span className="text-sm text-text-muted">{d.degree}</span>
              <span className="font-mono text-xs text-accent">{d.gpa} GPA</span>
              <span className="font-mono text-xs text-text-faint">
                {d.start} – {d.end}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
