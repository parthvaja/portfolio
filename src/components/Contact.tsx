import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Mail } from "lucide-react";
import AnimatedText from "@/components/ui/animated-underline-text";

const education = [
  { degree: "MS · Data Science (CS Track)", school: "University of Maryland, Baltimore County", gpa: "4.0", year: "Expected May 2027" },
  { degree: "BTech · Information Technology", school: "Institute of Advanced Research", gpa: "3.8", year: "Graduated April 2023" },
];

export default function Contact() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <>
      {/* Education */}
      <section className="py-24" ref={ref}>
        <div className="max-w-7xl mx-auto px-6">
          <motion.p className="font-mono text-muted-foreground text-sm mb-3" initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}>
            {"// education"}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="mb-12">
            <h2 className="text-3xl md:text-4xl font-heading">
              <AnimatedText text="Education" textClassName="text-foreground" />
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {education.map((ed, i) => (
              <motion.div
                key={ed.degree}
                className="relative bg-surface border border-border rounded-xl p-8 overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.15, duration: 0.5 }}
              >
                <span className="absolute top-4 right-6 font-heading text-6xl text-primary/5 select-none">{ed.gpa}</span>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-amber text-xs bg-amber/10 rounded px-2 py-0.5">{ed.gpa} GPA</span>
                  </div>
                  <h3 className="font-heading text-lg text-foreground mb-1">{ed.degree}</h3>
                  <p className="text-muted-foreground text-sm">{ed.school}</p>
                  <p className="font-mono text-muted-foreground text-xs mt-2">{ed.year}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24 relative">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
            <h2 className="text-3xl md:text-5xl font-heading mb-4">
              <AnimatedText text="Let's build something." textClassName="text-foreground" />
            </h2>
            <p className="text-muted-foreground text-base mb-8">
              Seeking Summer 2026 internships in SWE, ML Engineering, Data Engineering, and AI/ML. CPT authorized · Open anywhere in the US.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              <a href="mailto:parthmv1@umbc.edu" className="clip-skew bg-primary text-primary-foreground font-medium px-6 py-3 text-sm hover:bg-primary/90 transition-colors inline-flex items-center gap-2">
                <Mail size={16} /> parthmv1@umbc.edu
              </a>
              <a href="https://linkedin.com/in/parth-vaja" target="_blank" rel="noopener noreferrer" className="border border-border text-foreground font-medium px-6 py-3 rounded-md text-sm hover:border-primary/50 transition-colors inline-flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                LinkedIn
              </a>
              <a href="https://github.com/parthvaja" target="_blank" rel="noopener noreferrer" className="border border-border text-foreground font-medium px-6 py-3 rounded-md text-sm hover:border-primary/50 transition-colors inline-flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                GitHub
              </a>
            </div>

            <p className="font-mono text-muted-foreground text-xs inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot" />
              Actively applying · Summer 2026 · 📍 Baltimore, MD · CPT Authorized
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center">
        <p className="font-mono text-muted-foreground text-xs">© 2026 Parth Vaja. Built with conviction.</p>
      </footer>
    </>
  );
}
