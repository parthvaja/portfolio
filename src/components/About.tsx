import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Shield, Zap, TrendingUp } from "lucide-react";
import AnimatedText from "@/components/ui/animated-underline-text";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const stories = [
  {
    icon: Shield,
    title: "Production Rescue",
    desc: "Knovos pre-processor failing 2 weeks before court deadline. 48 hrs: diagnosed race conditions, redesigned threading. Zero crashes at trial.",
    result: "→ Courtroom-ready on time",
  },
  {
    icon: Zap,
    title: "$200K OCR Migration",
    desc: "Replaced third-party OCR vendor entirely. Async pipeline + Redis caching + confidence scoring. 1M+ files processed annually.",
    result: "→ 98% accuracy · 90% faster",
  },
  {
    icon: TrendingUp,
    title: "API at Scale",
    desc: "eDiscovery API on 2M+ records had critical bottlenecks. Redis caching + query optimization + async processing patterns.",
    result: "→ 40% throughput ↑ · 35% latency ↓",
  },
];

const stats = [
  { value: "5M+", label: "Files Processed" },
  { value: "$200K", label: "Cost Saved" },
  { value: "4.0", label: "GPA @ UMBC" },
];

export default function About() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about-section" className="py-24 relative" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        <motion.p
          className="font-mono text-muted-foreground text-sm mb-3"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
        >
          {"// about"}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-heading">
            <AnimatedText text="Who I Am" textClassName="text-foreground" />
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left — Bio */}
          <motion.div
            className="space-y-5"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.15 } } }}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
          >
            <motion.p variants={fadeUp} className="text-foreground/80 leading-relaxed">
              I'm a software engineer and ML practitioner who spent two years in the trenches of enterprise legal tech at Knovos — building data ingestion pipelines, REST APIs, and OCR systems that legal teams relied on in court.
            </motion.p>
            <motion.p variants={fadeUp} className="text-foreground/80 leading-relaxed">
              My stack is broad by design: <span className="font-mono text-foreground">C# / .NET</span> for production systems, <span className="font-mono text-foreground">Python</span> for ML, <span className="font-mono text-foreground">Java</span> for distributed pipelines. I believe the best engineers understand the full stack.
            </motion.p>
            <motion.p variants={fadeUp} className="text-foreground/80 leading-relaxed">
              Now at UMBC pursuing my MS in Data Science (<span className="font-mono text-amber">4.0 GPA</span>), building MindsetLens — an agentic AI platform that classifies student learning mindsets using <span className="font-mono text-foreground">HuggingFace + LangChain</span>.
            </motion.p>

            {/* Stats */}
            <motion.div variants={fadeUp} className="flex gap-8 pt-6 border-t border-border">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="font-mono text-amber text-2xl font-bold">{s.value}</div>
                  <div className="text-muted-foreground text-xs mt-1">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right — Story cards */}
          <motion.div
            className="space-y-4"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
          >
            {stories.map((s) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.title}
                  variants={{ hidden: { opacity: 0, x: 30 }, visible: { opacity: 1, x: 0, transition: { duration: 0.5 } } }}
                  className="group bg-surface border border-border rounded-lg p-5 pl-6 border-l-2 border-l-primary hover:translate-x-1 transition-transform cursor-default"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={16} className="text-primary" />
                    <span className="font-heading text-sm text-foreground">{s.title}</span>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
                  <p className="font-mono text-accent text-xs mt-2">{s.result}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
