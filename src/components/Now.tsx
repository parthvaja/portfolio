import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { now } from "@/content/site";

export default function Now() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="py-20 max-w-prose mx-auto px-6" ref={ref}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-3"
      >
        <div className="flex items-baseline gap-3">
          <h2 className="text-text">Now</h2>
          <span className="font-mono text-xs text-text-faint tracking-tight">
            Updated {now.lastUpdated}
          </span>
        </div>
        <p className="text-text-muted text-[15px] leading-[1.7]">{now.text}</p>
      </motion.div>
    </section>
  );
}
