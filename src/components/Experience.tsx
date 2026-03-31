import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import AnimatedText from "@/components/ui/animated-underline-text";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

interface Job {
  title: string;
  company: string;
  period: string;
  type: string;
  bullets: { text: string; tags: string[] }[];
  techTags: string[];
}

const jobs: Job[] = [
  {
    title: "Software Engineer",
    company: "Knovos",
    period: "May 2023 – Jul 2025",
    type: "Full-time · Legal Tech",
    bullets: [
      { text: "Engineered enterprise data ingestion system in .NET/C# supporting Slack, Teams, PST, forensic formats", tags: ["5M+ files", "99.5% uptime", "40% perf improvement"] },
      { text: "Architected RESTful APIs for eDiscovery platform via Redis + async", tags: ["2M+ records", "40% throughput ↑", "35% latency ↓"] },
      { text: "Replaced $200K+ third-party OCR vendor with Microsoft OCR integration", tags: ["98% accuracy", "90% faster", "1M+ files/yr"] },
      { text: "Java Spring Boot microservice for document redaction", tags: ["1M+ files/yr", "20% error reduction"] },
      { text: "Kerberos SSO with Active Directory integration via C# + LDAP", tags: ["200+ enterprise users"] },
    ],
    techTags: [".NET/C#", "Java Spring Boot", "Redis", "PostgreSQL", "REST APIs", "Kerberos", "OCR"],
  },
  {
    title: "Software Engineering Intern",
    company: "Knovos",
    period: "Jan 2023 – Apr 2023",
    type: "Internship · Legal Tech",
    bullets: [
      { text: "Stanford NLP + OpenNLP for PII extraction", tags: ["60+ entity types", "94% accuracy"] },
      { text: "Distributed ETL pipelines with Java + Hadoop MapReduce", tags: ["100K+ documents", "70% faster"] },
      { text: "Apache Solr search infrastructure", tags: ["500K+ documents", "sub-second queries", "97% retrieval accuracy"] },
    ],
    techTags: ["Java", "Hadoop MapReduce", "Apache Solr", "Stanford NLP", "OpenNLP", "ETL"],
  },
];

export default function Experience() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="experience" className="py-24 bg-surface/50" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        <motion.p className="font-mono text-muted-foreground text-sm mb-3" initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}>
          {"// experience"}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="mb-14">
          <h2 className="text-3xl md:text-4xl font-heading">
            <AnimatedText text="Where I've Built" textClassName="text-foreground" />
          </h2>
        </motion.div>

        <div className="relative pl-8 border-l border-border">
          {jobs.map((job, i) => (
            <motion.div
              key={i}
              className="relative mb-14 last:mb-0"
              variants={fadeUp}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              transition={{ delay: i * 0.2 }}
            >
              {/* Timeline dot */}
              <div className="absolute -left-[calc(2rem+5px)] top-1 w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.5)]" />

              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 mb-1">
                <h3 className="font-heading text-lg text-foreground">{job.title}</h3>
                <span className="text-primary font-mono text-sm">@ {job.company}</span>
              </div>
              <p className="font-mono text-muted-foreground text-xs mb-4">{job.period} | {job.type}</p>

              <ul className="space-y-3">
                {job.bullets.map((b, j) => (
                  <li key={j} className="text-foreground/80 text-sm leading-relaxed">
                    {b.text}{" "}
                    {b.tags.map((tag) => (
                      <span key={tag} className="inline-block font-mono text-amber text-xs bg-amber/10 rounded px-1.5 py-0.5 ml-1">[{tag}]</span>
                    ))}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2 mt-4">
                {job.techTags.map((t) => (
                  <span key={t} className="bg-secondary text-muted-foreground border border-border rounded-full px-2.5 py-0.5 text-xs font-mono">{t}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
