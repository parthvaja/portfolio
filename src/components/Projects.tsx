"use client";

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { projects } from "@/content/site";
import { Terminal } from "./Terminal";

const tabs = [
  { id: "projects", label: "Projects" },
  { id: "terminal", label: "Terminal" },
];

export function Projects() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [activeTab, setActiveTab] = useState("projects");

  return (
    <section id="projects" ref={ref} className="py-32 px-6">
      <div className="mx-auto max-w-6xl">
        {/* Section title */}
        <motion.h2
          className="mb-8 text-center font-serif text-text font-medium"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          Find My Work
        </motion.h2>

        {/* Tab navigation */}
        <motion.div
          className="mb-12 flex items-center justify-center"
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          <div className="flex items-center gap-1 rounded-full border border-border bg-surface/50 p-1.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative rounded-full px-5 py-2 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-text text-bg shadow-sm"
                    : "text-text-muted hover:text-text"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === "projects" && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              {/* Featured projects — wider */}
              <div className="grid gap-6 md:grid-cols-2">
                {projects.filter(p => p.featured).map((project, i) => (
                  <ProjectCard key={project.title} project={project} index={i} featured />
                ))}
              </div>

              {/* Standard projects */}
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {projects.filter(p => !p.featured).map((project, i) => (
                  <ProjectCard key={project.title} project={project} index={i + 2} />
                ))}
              </div>

              {/* GitHub link */}
              <div className="mt-12 text-center">
                <a
                  href="https://github.com/parthvaja"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-accent"
                >
                  See everything on GitHub
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </div>
            </motion.div>
          )}

          {activeTab === "terminal" && (
            <motion.div
              key="terminal"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <Terminal embedded />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  index,
  featured = false,
}: {
  project: (typeof projects)[number];
  index: number;
  featured?: boolean;
}) {
  return (
    <motion.article
      className="group relative overflow-hidden rounded-2xl border border-border bg-surface/30 transition-all hover:shadow-lg hover:border-accent/30"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.05,
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
      }}
    >
      {/* Preview thumbnail */}
      <div className={`overflow-hidden bg-bg-subtle ${featured ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
        {project.preview ? (
          <img
            src={project.preview}
            alt={`${project.title} preview`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${getProjectGradient(project.title)})`,
            }}
          >
            <span className="text-4xl font-serif font-bold text-white/90">
              {project.title.split(" ").map(w => w[0]).join("")}
            </span>
          </div>
        )}
      </div>

      {/* Card body with details */}
      <div className="p-5">
        {/* Title + year + links */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className={`font-medium text-text ${featured ? "text-lg" : "text-base"}`}>
              {project.title}
            </h3>
            <span className="mt-0.5 block font-mono text-xs text-text-faint">{project.year}</span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub`}
                className="text-text-muted hover:text-accent transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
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
                className="text-text-muted hover:text-accent transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* Blurb — 2-3 lines */}
        <p className="mt-3 text-sm leading-relaxed text-text-muted line-clamp-3">
          {project.blurb}
        </p>

        {/* Metrics */}
        {project.metrics && project.metrics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {project.metrics.map((m) => (
              <span
                key={m.label}
                className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-xs text-accent"
              >
                {m.value}
              </span>
            ))}
          </div>
        )}

        {/* Stack */}
        <p className="mt-3 font-mono text-xs text-text-faint">
          {project.stack.join(" · ")}
        </p>
      </div>
    </motion.article>
  );
}

function getProjectGradient(title: string): string {
  const gradients: Record<string, string> = {
    "Verdict": "#1a1a2e, #16213e, #0f3460",
    "MindsetLens": "#2d1b69, #5b2c6f, #8e44ad",
    "AI Code Review Bot": "#1a1a1d, #2d2d30, #404040",
    "PII Extraction System": "#1b4332, #2d6a4f, #40916c",
    "Tuition Payoff Optimizer": "#7f1d1d, #991b1b, #dc2626",
  };
  return gradients[title] || "#1a1a1d, #2d2d30, #404040";
}
