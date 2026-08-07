"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { projects } from "@/content/site";

export function Projects() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  const featured = projects.filter((p) => p.featured);
  const standard = projects.filter((p) => !p.featured);

  return (
    <section id="projects" ref={ref} className="py-32 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.h2
          className="mb-16 font-serif text-text"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          Projects
        </motion.h2>

        {/* Featured projects — wider cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {featured.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} inView={inView} featured />
          ))}
        </div>

        {/* Standard projects */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {standard.map((project, i) => (
            <ProjectCard
              key={project.title}
              project={project}
              index={i + featured.length}
              inView={inView}
            />
          ))}
        </div>

        {/* GitHub link */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5 }}
        >
          <a
            href="https://github.com/parthvaja"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-accent"
          >
            See everything on GitHub
            <span aria-hidden="true">&rarr;</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  index,
  inView,
  featured = false,
}: {
  project: (typeof projects)[number];
  index: number;
  inView: boolean;
  featured?: boolean;
}) {
  return (
    <motion.article
      className={`group relative overflow-hidden rounded-xl border border-border bg-surface/50 p-6 transition-colors hover:border-accent/40 ${
        featured ? "md:p-8" : ""
      }`}
      initial={{ opacity: 0, y: 12 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{
        delay: index * 0.05,
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
      }}
    >
      {/* Preview thumbnail */}
      {project.preview && (
        <div className="mb-4 overflow-hidden rounded-lg bg-bg-subtle">
          <img
            src={project.preview}
            alt={`${project.title} preview`}
            className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3
            className={`font-medium text-text transition-colors group-hover:text-accent ${
              featured ? "text-xl" : "text-base"
            }`}
          >
            {project.title}
          </h3>
          <span className="mt-1 block font-mono text-xs text-text-faint">
            {project.year}
          </span>
        </div>

        {/* Links */}
        <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
          {project.repo && (
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} GitHub`}
              className="text-text-muted hover:text-accent"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
              </svg>
            </a>
          )}
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} live`}
              className="text-text-muted hover:text-accent"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          )}
        </div>
      </div>

      {/* Blurb */}
      <p className="mt-3 text-sm leading-relaxed text-text-muted">
        {project.blurb}
      </p>

      {/* Metrics */}
      {project.metrics && project.metrics.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {project.metrics.map((m) => (
            <span
              key={m.label}
              className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-xs text-accent"
            >
              {m.value} {m.label}
            </span>
          ))}
        </div>
      )}

      {/* Stack */}
      <p className="mt-4 font-mono text-xs text-text-faint">
        {project.stack.join(" · ")}
      </p>
    </motion.article>
  );
}
