import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { roles } from "@/content/site";

const ease = [0.16, 1, 0.3, 1] as const;

export default function Experience() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="experience" className="py-20 max-w-grid mx-auto px-6" ref={ref}>
      <motion.h2
        className="text-text mb-10"
        initial={{ opacity: 0, y: 8 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.4, ease }}
      >
        Experience
      </motion.h2>

      <div className="space-y-0">
        {roles.map((role, i) => (
          <motion.article
            key={`${role.company}-${role.start}`}
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: i * 0.04, ease }}
            className={`py-6 ${i !== roles.length - 1 ? "border-b border-border" : ""}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-1">
              <div className="flex items-center gap-2">
                {role.current && (
                  <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                )}
                <h3 className="text-text">
                  {role.title}{" "}
                  <span className="text-text-muted font-normal">
                    at {role.company}
                  </span>
                </h3>
              </div>
              <span className="font-mono text-xs text-text-faint tracking-tight whitespace-nowrap">
                {role.start} – {role.end}
              </span>
            </div>

            <p className="text-text-muted text-sm mb-3">{role.summary}</p>

            <ul className="space-y-1.5">
              {role.bullets.map((bullet, j) => (
                <li
                  key={j}
                  className="text-text-muted text-sm leading-[1.65] pl-4 relative before:content-[''] before:absolute before:left-0 before:top-[0.55em] before:w-1 before:h-px before:bg-text-faint"
                >
                  {bullet}
                </li>
              ))}
            </ul>

            {role.metrics && role.metrics.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {role.metrics.map((m) => (
                  <span
                    key={m.label}
                    className="font-mono text-xs text-accent bg-accent/10 rounded-full px-2.5 py-0.5 tracking-tight"
                  >
                    {m.value} {m.label}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-3">
              <span className="font-mono text-xs text-text-faint tracking-tight">
                {role.stack.join(", ")}
              </span>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
