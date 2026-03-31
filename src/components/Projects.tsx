import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Brain, TrendingUp, Bot, Shield, Search, ExternalLink } from "lucide-react";
import AnimatedText from "@/components/ui/animated-underline-text";

const projects = [
  {
    icon: Brain,
    title: "MindsetLens",
    featured: true,
    subtitle: "Agentic AI · Full-Stack",
    desc: "Full-stack agentic AI platform. NLP pipeline classifies student learning mindsets using HuggingFace transformers. LangChain orchestrates Claude API workflows. JWT auth, PostgreSQL, Docker.",
    metrics: ["82% F1-Score", "<200ms Inference", "90% Satisfaction", "200+ Students"],
    stack: ["Python", "FastAPI", "React", "HuggingFace", "LangChain", "PostgreSQL", "Docker"],
    github: "https://github.com/parthvaja/Adaptive-Learning-Mindset-Detector",
    span: "col-span-12 md:col-span-7",
  },
  {
    icon: TrendingUp,
    title: "Tuition Payoff Optimizer",
    subtitle: "Full-Stack · Financial Modeling",
    desc: "Full-stack financial planning app. Monte Carlo simulation models market uncertainty across loan payoff vs investment scenarios.",
    metrics: ["Monte Carlo Simulation", "Full-Stack TypeScript"],
    stack: ["TypeScript", "React", "FastAPI", "Python", "Docker", "Chart.js"],
    github: "https://github.com/parthvaja/TuitionPayoffOptimizer",
    span: "col-span-12 md:col-span-5",
  },
  {
    icon: Bot,
    title: "CF AI Code Review Bot",
    subtitle: "CI/CD · AI Integration",
    desc: "AI-powered code review bot integrating with CI pipelines to provide contextual, intelligent feedback on pull requests.",
    metrics: [],
    stack: ["TypeScript", "AI Integration", "CI/CD", "GitHub Actions"],
    github: "https://github.com/parthvaja/cf_ai_code_review_bot",
    span: "col-span-12 md:col-span-4",
  },
  {
    icon: Shield,
    title: "PII Extraction System",
    subtitle: "NLP · Legal Tech",
    desc: "Production NLP pipeline extracting 60+ PII entity types from legal documents. Rule-based classifiers + statistical NLP + Apache Solr indexing.",
    metrics: ["94% Accuracy", "60+ Entity Types", "100K+ Documents"],
    stack: ["Java", "Stanford NLP", "OpenNLP", "Apache Solr", "Hadoop"],
    github: "https://github.com/parthvaja/PII_Extraction",
    span: "col-span-12 md:col-span-4",
  },
  {
    icon: Search,
    title: "Budget2Broker",
    subtitle: "LLM · Financial AI",
    desc: "AI-powered personal investment coach for beginners. Analyzes user budget to generate personalized stock market guidance.",
    metrics: [],
    stack: ["JavaScript", "LLM Integration", "Financial Modeling"],
    github: "https://github.com/hutaa/Budget2Broker",
    span: "col-span-12 md:col-span-4",
  },
];

export default function Projects() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="projects" className="py-24" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        <motion.p className="font-mono text-muted-foreground text-sm mb-3" initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}>
          {"// projects"}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="mb-14">
          <h2 className="text-3xl md:text-4xl font-heading">
            <AnimatedText text="What I've Built" textClassName="text-foreground" />
          </h2>
        </motion.div>

        <div className="grid grid-cols-12 gap-4">
          {projects.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                className={`${p.span} group relative`}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                {/* Glowing border on hover */}
                <div className="absolute -inset-px rounded-xl bg-gradient-to-r from-primary/0 via-primary/0 to-accent/0 group-hover:from-primary/30 group-hover:via-primary/10 group-hover:to-accent/30 transition-all duration-500 blur-sm" />
                <div className="relative bg-surface border border-border rounded-xl p-6 h-full flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon size={20} className="text-primary" />
                      </div>
                      {p.featured && (
                        <span className="bg-primary/20 text-primary text-[10px] font-mono font-bold px-2 py-0.5 rounded">FEATURED</span>
                      )}
                    </div>
                    <a href={p.github} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                      <ExternalLink size={16} />
                    </a>
                  </div>

                  <h3 className="font-heading text-lg text-foreground mb-0.5">{p.title}</h3>
                  <p className="font-mono text-muted-foreground text-xs mb-3">{p.subtitle}</p>
                  <p className="text-foreground/70 text-sm leading-relaxed mb-4 flex-1">{p.desc}</p>

                  {p.metrics.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {p.metrics.map((m) => (
                        <span key={m} className="font-mono text-amber text-xs bg-amber/10 rounded px-2 py-0.5">{m}</span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {p.stack.map((t) => (
                      <span key={t} className="bg-secondary text-muted-foreground text-[10px] font-mono px-2 py-0.5 rounded-full border border-border">{t}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
