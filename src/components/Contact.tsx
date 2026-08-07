"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { social, availability } from "@/content/site";

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="contact" ref={ref} className="py-32 px-6">
      <div className="mx-auto max-w-3xl text-center">
        <motion.h2
          className="font-serif text-text"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          Get in touch
        </motion.h2>

        {/* Email as large serif link */}
        <motion.a
          href={`mailto:${social.email}`}
          className="mt-6 inline-block font-serif text-2xl text-accent transition-opacity hover:opacity-80 md:text-3xl"
          initial={{ opacity: 0, y: 8 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          {social.email}
        </motion.a>

        {/* Social links */}
        <motion.div
          className="mt-6 flex items-center justify-center gap-6"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <a
            href={social.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-text-muted transition-colors hover:text-accent"
          >
            GitHub
          </a>
          <a
            href={social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-text-muted transition-colors hover:text-accent"
          >
            LinkedIn
          </a>
        </motion.div>

        {/* Availability */}
        <motion.p
          className="mt-8 font-mono text-xs text-text-faint"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          {availability.status}
        </motion.p>
      </div>
    </section>
  );
}
