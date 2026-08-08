"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import { roles } from "@/content/site";
import { LineageGraph } from "./LineageGraph";

// Map each role to relevant lineage graph nodes (skills & systems they used)
const roleNodeSubsets: Record<string, string[]> = {
  "BeOne Medicines": [
    "python", "sql", "sqlglot", "networkx", "lineage", "langchain",
    "copilot", "sharepoint", "redshift", "docker",
  ],
  "Knovos-SE": [
    "csharp", "java", "sql", "redis", "spring", "ingestion", "ocr",
    "restapi", "redaction", "postgres", "docker", "production",
  ],
  "Knovos-Intern": [
    "java", "sql", "nlp", "hadoop", "solr", "etl", "spring", "production",
  ],
};

function getRoleKey(role: typeof roles[number]): string {
  if (role.company === "BeOne Medicines") return "BeOne Medicines";
  if (role.title.includes("Intern")) return "Knovos-Intern";
  return "Knovos-SE";
}

function getDuration(start: string, end: string): string {
  // Simple duration calc
  const startDate = new Date(start);
  const endDate = end === "Present" ? new Date() : new Date(end);
  const months = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
  if (months >= 12) {
    const years = Math.floor(months / 12);
    const rem = months % 12;
    return rem > 0 ? `~${years} Year${years > 1 ? "s" : ""} ${rem} Month${rem > 1 ? "s" : ""}` : `~${years} Year${years > 1 ? "s" : ""}`;
  }
  return `${months} Month${months > 1 ? "s" : ""}`;
}

export function Experience() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [activeIndex, setActiveIndex] = useState(0);

  const roleRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = roleRefs.current.indexOf(entry.target as HTMLDivElement);
            if (idx !== -1) setActiveIndex(idx);
          }
        }
      },
      { threshold: 0.5 }
    );

    for (const el of roleRefs.current) {
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const activeNodeSet = useMemo(() => {
    const key = getRoleKey(roles[activeIndex]);
    const ids = roleNodeSubsets[key] || [];
    return new Set(ids);
  }, [activeIndex]);

  return (
    <section id="experience" ref={ref} className="py-32 px-6">
      <div className="mx-auto max-w-6xl">
        {/* Big serif title — matching "Destructuring My Work Experience." */}
        <motion.h2
          className="mb-20 font-serif text-text font-medium"
          style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          Tracing My Work Lineage.
        </motion.h2>

        <div className="flex gap-16">
          {/* Left: Lineage graph — filters per role (like the robot disassembling) */}
          <div className="hidden lg:block lg:w-[400px] lg:flex-shrink-0">
            <div className="sticky top-32 h-[500px] rounded-2xl border border-border bg-surface/30 overflow-hidden">
              <LineageGraph activeNodes={activeNodeSet} />
              <div className="absolute bottom-3 left-3 font-mono text-[10px] text-text-faint">
                {activeNodeSet.size} nodes active
              </div>
            </div>
          </div>

          {/* Right: Experience entries — "Title @ Company" format */}
          <div className="flex-1 space-y-24">
            {roles.map((role, i) => (
              <motion.div
                key={`${role.company}-${role.title}`}
                ref={(el) => { roleRefs.current[i] = el; }}
                initial={{ opacity: 0, y: 12 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  delay: i * 0.1,
                  duration: 0.5,
                  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                }}
              >
                {/* Title @ Company */}
                <h3 className="text-2xl font-bold text-text md:text-3xl">
                  {role.title} @{" "}
                  <span className="text-accent">{role.company}</span>
                </h3>

                {/* Date + duration */}
                <p className="mt-2 text-base font-semibold text-accent">
                  {role.start} – {role.end} ({getDuration(role.start, role.end)})
                </p>

                {/* Summary */}
                <p className="mt-4 text-base text-text-muted">{role.summary}</p>

                {/* Bullets with bold keywords */}
                <ul className="mt-6 space-y-3">
                  {role.bullets.map((bullet, bi) => (
                    <li
                      key={bi}
                      className="flex gap-3 text-base leading-relaxed text-text-muted"
                    >
                      <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-text" />
                      <span dangerouslySetInnerHTML={{
                        __html: highlightKeywords(bullet)
                      }} />
                    </li>
                  ))}
                </ul>

                {/* Stack */}
                <p className="mt-4 font-mono text-xs text-text-faint">
                  {role.stack.join(" · ")}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Bold specific technical keywords in bullets
function highlightKeywords(text: string): string {
  const keywords = [
    ".NET", "C#", "Java", "Python", "SQL", "Redis", "Redshift",
    "sqlglot", "networkx", "Spring Boot", "Hadoop MapReduce",
    "Apache Solr", "Stanford NLP", "OpenNLP", "Kerberos",
    "Microsoft OCR", "SharePoint", "Copilot Studio",
    "REST API", "multithreading", "AWS EC2",
    "99.5%", "40%", "35%", "98%", "90%", "94%", "70%", "20%",
    "5M+", "2M+", "1M+", "100K+", "500K+", "200+", "60+",
    "$200K/yr", "$200K",
    "Next.js", "Node.js", "GraphQL", "TypeScript",
    "React Native", "FastAPI", "Docker",
  ];

  let result = text;
  for (const kw of keywords) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result.replace(
      new RegExp(`(${escaped})`, "g"),
      "<strong class='text-text font-semibold'>$1</strong>"
    );
  }
  return result;
}
