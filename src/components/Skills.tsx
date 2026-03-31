import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import AnimatedText from "@/components/ui/animated-underline-text";

const skillGroups = [
  {
    label: "Languages",
    skills: [
      { name: "Python", pct: 95 },
      { name: "C#/.NET", pct: 90 },
      { name: "Java", pct: 85 },
      { name: "SQL", pct: 88 },
      { name: "TypeScript", pct: 75 },
    ],
  },
  {
    label: "ML / AI",
    skills: [
      { name: "HuggingFace", pct: 88 },
      { name: "LangChain", pct: 85 },
      { name: "PyTorch", pct: 80 },
      { name: "RAG Pipelines", pct: 82 },
      { name: "Prompt Eng", pct: 88 },
    ],
  },
  {
    label: "Backend",
    skills: [
      { name: "RESTful APIs", pct: 93 },
      { name: "Spring Boot", pct: 82 },
      { name: "Redis", pct: 80 },
      { name: "Multithreading", pct: 87 },
      { name: "Microservices", pct: 78 },
    ],
  },
  {
    label: "Data / Big Data",
    skills: [
      { name: "ETL Pipelines", pct: 85 },
      { name: "Hadoop MapReduce", pct: 82 },
      { name: "Apache Solr", pct: 80 },
      { name: "PostgreSQL", pct: 88 },
      { name: "Pandas/NumPy", pct: 90 },
    ],
  },
  {
    label: "Cloud / DevOps",
    skills: [
      { name: "AWS (EC2/S3/Lambda)", pct: 75 },
      { name: "Docker", pct: 83 },
      { name: "CI/CD", pct: 78 },
      { name: "Git", pct: 90 },
    ],
  },
  {
    label: "NLP / Security",
    skills: [
      { name: "Stanford NLP/OpenNLP", pct: 85 },
      { name: "OCR Systems", pct: 85 },
      { name: "Kerberos/SSO/AD", pct: 80 },
      { name: "TensorFlow", pct: 78 },
    ],
  },
];

export default function Skills() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="skills" className="py-24 bg-surface/50" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        <motion.p className="font-mono text-muted-foreground text-sm mb-3" initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}>
          {"// skills"}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="mb-14">
          <h2 className="text-3xl md:text-4xl font-heading">
            <AnimatedText text="Tech Stack" textClassName="text-foreground" />
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {skillGroups.map((group, gi) => (
            <motion.div
              key={group.label}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: gi * 0.1 }}
            >
              <h3 className="font-mono text-primary text-sm mb-5">{group.label}</h3>
              <div className="space-y-3">
                {group.skills.map((skill, si) => (
                  <div key={skill.name}>
                    <div className="flex justify-between mb-1">
                      <span className="text-foreground/80 text-sm">{skill.name}</span>
                      <span className="font-mono text-amber text-xs">{skill.pct}%</span>
                    </div>
                    <div className="h-1.5 bg-border rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)))" }}
                        initial={{ width: 0 }}
                        animate={inView ? { width: `${skill.pct}%` } : { width: 0 }}
                        transition={{ duration: 1.2, delay: gi * 0.1 + si * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
