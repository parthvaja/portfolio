"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import { roles } from "@/content/site";
import { LineageGraph } from "./LineageGraph";

// Map each role to relevant lineage graph nodes (by company)
// BeOne = the full lineage graph (it's their system)
// Knovos SE = ingestion/processing nodes
// Knovos Intern = ETL/search nodes
const roleNodeSubsets: Record<string, string[]> = {
  "BeOne Medicines": [
    "raw_transactions", "raw_accounts", "raw_products", "stg_invoices", "stg_regions",
    "sp_transform_sales", "sp_enrich_accounts", "sp_build_inventory", "sp_aggregate_daily",
    "sp_calc_margins", "dim_account", "dim_product", "fct_sales", "fct_inventory",
    "agg_daily_revenue", "agg_margin_report", "rpt_exec_summary", "rpt_ops_dashboard",
  ],
  "Knovos-SE": [
    "raw_transactions", "raw_accounts", "sp_transform_sales", "sp_enrich_accounts",
    "fct_sales", "dim_account", "sp_aggregate_daily", "agg_daily_revenue",
    "rpt_exec_summary",
  ],
  "Knovos-Intern": [
    "raw_products", "stg_invoices", "sp_build_inventory", "fct_inventory",
    "dim_product", "sp_calc_margins", "agg_margin_report", "rpt_ops_dashboard",
  ],
};

function getRoleKey(role: typeof roles[number]): string {
  if (role.company === "BeOne Medicines") return "BeOne Medicines";
  if (role.title.includes("Intern")) return "Knovos-Intern";
  return "Knovos-SE";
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
        <motion.h2
          className="mb-16 font-serif text-text"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          Tracing Lineage
        </motion.h2>

        <div className="flex gap-12">
          {/* Left: Lineage graph that filters per role */}
          <div className="hidden lg:block lg:w-[400px] lg:flex-shrink-0">
            <div className="sticky top-32 h-[500px] rounded-xl border border-border bg-surface/30 overflow-hidden">
              <LineageGraph activeNodes={activeNodeSet} />
              <div className="absolute bottom-3 left-3 font-mono text-[10px] text-text-faint">
                {activeNodeSet.size} nodes active
              </div>
            </div>
          </div>

          {/* Right: Timeline */}
          <div className="relative flex-1">
            {/* Timeline line */}
            <div className="absolute left-0 top-0 bottom-0 w-px bg-border md:left-4" />

            {roles.map((role, i) => (
              <motion.div
                key={`${role.company}-${role.title}`}
                ref={(el) => { roleRefs.current[i] = el; }}
                className="relative mb-16 pl-10 md:pl-14"
                initial={{ opacity: 0, y: 12 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  delay: i * 0.1,
                  duration: 0.5,
                  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                }}
              >
                {/* Timeline dot */}
                <div
                  className={`absolute top-2 left-0 md:left-4 h-3 w-3 -translate-x-1/2 rounded-full border-2 transition-colors ${
                    role.current
                      ? "border-accent bg-accent"
                      : i === activeIndex
                        ? "border-accent bg-transparent"
                        : "border-border bg-transparent"
                  }`}
                />

                {/* Role header */}
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="text-lg font-medium text-accent">
                    {role.company}
                  </h3>
                  <span className="text-sm text-text">{role.title}</span>
                  <span className="font-mono text-xs text-text-faint">
                    {role.start} – {role.end}
                    {role.location && ` · ${role.location}`}
                  </span>
                </div>

                {/* Summary */}
                <p className="mt-2 text-sm text-text-muted">{role.summary}</p>

                {/* Bullets */}
                <ul className="mt-4 space-y-2">
                  {role.bullets.map((bullet, bi) => (
                    <li
                      key={bi}
                      className="flex gap-2 text-sm leading-relaxed text-text-muted"
                    >
                      <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-accent" />
                      {bullet}
                    </li>
                  ))}
                </ul>

                {/* Metrics */}
                {role.metrics && role.metrics.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {role.metrics.map((m) => (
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
                <p className="mt-3 font-mono text-xs text-text-faint">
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
