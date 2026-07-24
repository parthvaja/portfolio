import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { skills } from "@/content/site";

const ease = [0.16, 1, 0.3, 1] as const;

export default function Skills() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="skills" className="py-20 max-w-grid mx-auto px-6" ref={ref}>
      <motion.h2
        className="text-text mb-10"
        initial={{ opacity: 0, y: 8 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.4, ease }}
      >
        Skills
      </motion.h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {skills.map((group, i) => (
          <motion.div
            key={group.label}
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: i * 0.04, ease }}
            className="flex gap-4"
          >
            <span className="font-mono text-xs text-text-faint tracking-tight w-20 flex-shrink-0 pt-0.5">
              {group.label}
            </span>
            <span className="text-text-muted text-sm">
              {group.items.join(", ")}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
