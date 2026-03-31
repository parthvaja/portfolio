import { motion } from "framer-motion";
import { useTypewriter } from "@/hooks/use-typewriter";
import { useEffect, useState } from "react";

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

function SplinePanel() {
  const [Comp, setComp] = useState<any>(null);
  const [errored, setErr] = useState(false);

  useEffect(() => {
    import("@splinetool/react-spline")
      .then((mod) => setComp(() => mod.default))
      .catch(() => setErr(true));
  }, []);

  if (errored) return <ParticleFallback />;
  if (!Comp) return <div className="flex items-center justify-center h-full"><div className="loader" /></div>;
  return <Comp scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" />;
}

function ParticleFallback() {
  const labels = ["HuggingFace", "LangChain", ".NET/C#", "FastAPI", "PyTorch", "Hadoop", "Redis", "Docker", "PostgreSQL"];
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {labels.map((label, i) => {
        const angle = (i / labels.length) * Math.PI * 2;
        const r = 120;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        return (
          <motion.span
            key={label}
            className="absolute font-mono text-xs text-primary/70"
            style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
            animate={{ y: [0, -8, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.3 }}
          >
            {label}
          </motion.span>
        );
      })}
      <div className="w-2 h-2 rounded-full bg-primary animate-pulse-dot" />
    </div>
  );
}

export default function Hero() {
  const typed = useTypewriter();

  return (
    <section id="about" className="relative min-h-screen flex items-center pt-24 pb-16 grid-overlay overflow-hidden">
      {/* Spotlight glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left */}
        <motion.div
          className="lg:col-span-7 space-y-6"
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          <motion.p variants={fadeUp} className="font-mono text-accent text-sm">
            ▸ MS Data Science · UMBC · 4.0 GPA
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="font-heading text-gradient leading-[1.05]"
            style={{ fontSize: "clamp(3.2rem, 7vw, 7rem)" }}
          >
            Parth <br />Vaja
          </motion.h1>

          <motion.div variants={fadeUp} className="font-mono text-muted-foreground text-base h-7">
            {typed}<span className="animate-blink text-primary">|</span>
          </motion.div>

          <motion.p variants={fadeUp} className="text-foreground/80 text-base max-w-xl leading-relaxed">
            Engineer who ships. Two years building production systems at Knovos —{" "}
            <span className="font-mono text-foreground">5M+</span> files processed,{" "}
            <span className="font-mono text-amber">$200K</span> OCR vendor eliminated,{" "}
            <span className="font-mono text-foreground">2M+</span> records served at{" "}
            <span className="font-mono text-accent">40%</span> higher throughput.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
            <a href="#projects" className="clip-skew bg-primary text-primary-foreground font-medium px-7 py-3 text-sm hover:bg-primary/90 transition-colors">
              VIEW WORK
            </a>
            <a href="#contact" className="border border-border text-foreground font-medium px-7 py-3 rounded-md text-sm hover:border-primary/50 hover:text-primary transition-colors">
              GET IN TOUCH
            </a>
          </motion.div>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-2 pt-2">
            <span className="inline-flex items-center gap-1.5 bg-accent/10 text-accent border border-accent/20 rounded-full px-3 py-1 text-xs font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot" /> Open to Summer 2026
            </span>
            <span className="bg-secondary text-muted-foreground border border-border rounded-full px-3 py-1 text-xs font-mono">CPT Authorized · F-1</span>
            <span className="bg-secondary text-muted-foreground border border-border rounded-full px-3 py-1 text-xs font-mono">SWE · ML Eng · Data Eng</span>
            <span className="bg-secondary text-muted-foreground border border-border rounded-full px-3 py-1 text-xs font-mono">Relocate Anywhere US</span>
          </motion.div>
        </motion.div>

        {/* Right — Spline */}
        <motion.div
          className="lg:col-span-5 relative aspect-square max-w-lg mx-auto w-full"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          {/* Corner accents */}
          <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-primary/30" />
          <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-primary/30" />
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-primary/30" />
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-primary/30" />
          {/* Glow */}
          <div className="absolute inset-0 bg-primary/5 rounded-2xl blur-3xl pointer-events-none" />
          <div className="relative w-full h-full border border-border/30 rounded-xl overflow-hidden bg-surface/50">
            <SplinePanel />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
