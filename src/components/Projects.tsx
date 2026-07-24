import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, type MouseEvent as ReactMouseEvent } from "react";
import { projects, social } from "@/content/site";
import type { Project } from "@/content/site";

const ease = [0.16, 1, 0.3, 1] as const;

function TiltCard({ project, delay }: { project: Project; delay: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), { damping: 20, stiffness: 200 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-6, 6]), { damping: 20, stiffness: 200 });
  const shineX = useTransform(mouseX, [0, 1], ["-100%", "200%"]);
  const shineY = useTransform(mouseY, [0, 1], ["-100%", "200%"]);

  const handleMouseMove = (e: ReactMouseEvent) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease }}
      className="mb-4"
      style={{ perspective: 800 }}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group relative"
      >
        {/* Glow border */}
        <div className="absolute -inset-px rounded-xl bg-gradient-to-r from-accent/20 via-accent/5 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm" />

        <div className="relative border border-border rounded-xl p-6 bg-bg-subtle/50 overflow-hidden">
          {/* Light reflection / shine */}
          <motion.div
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at var(--shine-x) var(--shine-y), hsl(var(--accent) / 0.08) 0%, transparent 60%)`,
              // @ts-expect-error css custom properties
              "--shine-x": shineX,
              "--shine-y": shineY,
            }}
          />

          <div className="relative z-10">
            <div className="flex items-baseline justify-between mb-2">
              <div className="flex items-baseline gap-3">
                <h3 className="text-text text-lg font-medium">
                  {project.repo ? (
                    <a href={project.repo} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors duration-150">
                      {project.title}
                    </a>
                  ) : (
                    project.title
                  )}
                </h3>
                {project.featured && (
                  <span className="font-mono text-[10px] text-accent tracking-tight">featured</span>
                )}
              </div>
              <span className="font-mono text-xs text-text-faint tracking-tight">{project.year}</span>
            </div>

            <p className="text-text-muted text-sm leading-[1.65] mb-4">{project.blurb}</p>

            {project.metrics && project.metrics.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {project.metrics.map((m) => (
                  <span
                    key={m.label}
                    className="font-mono text-xs text-accent bg-accent/10 rounded-full px-2.5 py-0.5 tracking-tight"
                  >
                    {m.value} {m.label}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-4">
              <span className="font-mono text-xs text-text-faint tracking-tight">
                {project.stack.join(", ")}
              </span>

              {project.repo && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-text-muted hover:text-accent transition-colors duration-150"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17l9.2-9.2M17 17V7H7" />
                  </svg>
                  View source
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const githubUrl = social.find((s) => s.label === "GitHub")?.url;

  return (
    <section id="projects" className="py-20 max-w-grid mx-auto px-6" ref={ref}>
      <motion.h2
        className="text-text mb-10"
        initial={{ opacity: 0, y: 8 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.4, ease }}
      >
        Projects
      </motion.h2>

      <div className="space-y-0">
        {inView && projects.map((project, i) => (
          <TiltCard key={project.title} project={project} delay={i * 0.04} />
        ))}
      </div>

      {githubUrl && (
        <motion.p
          className="mt-8"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.4, delay: projects.length * 0.04, ease }}
        >
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted text-sm hover:text-text transition-colors duration-150"
          >
            See all on GitHub &rarr;
          </a>
        </motion.p>
      )}
    </section>
  );
}
