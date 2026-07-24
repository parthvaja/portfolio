import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { education } from "@/content/site";

const ease = [0.16, 1, 0.3, 1] as const;

export default function Education() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="py-20 max-w-prose mx-auto px-6" ref={ref}>
      <motion.h2
        className="text-text mb-10"
        initial={{ opacity: 0, y: 8 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.4, ease }}
      >
        Education
      </motion.h2>

      <div className="space-y-4">
        {education.map((ed, i) => (
          <motion.div
            key={ed.school}
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: i * 0.04, ease }}
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
              <div>
                <span className="text-text text-sm">{ed.degree}</span>
                <span className="text-text-muted text-sm"> · {ed.school}</span>
                <span className="text-text-faint text-sm"> · {ed.gpa} GPA</span>
              </div>
              <span className="font-mono text-xs text-text-faint tracking-tight whitespace-nowrap">
                {ed.start} – {ed.end}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
