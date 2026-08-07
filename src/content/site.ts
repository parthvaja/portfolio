// ──────────────────────────────────────────────
// content/site.ts — single source of truth
// ──────────────────────────────────────────────
// To edit your portfolio content, update the exports below.
// All components read from here — zero literal copy in JSX.
// Optional fields (repo, live, preview, metrics) render
// gracefully when absent.
// ──────────────────────────────────────────────

/* ── Interfaces ── */

export interface Metric {
  value: string;
  label: string;
}

export interface Role {
  company: string;
  title: string;
  location: string;
  start: string;
  end: string | "Present";
  current?: boolean;
  summary: string;
  bullets: string[];
  metrics?: Metric[];
  stack: string[];
  href?: string;
}

export interface Project {
  title: string;
  blurb: string;
  year: string;
  stack: string[];
  metrics?: Metric[];
  repo?: string;
  live?: string;
  preview?: string;
  featured?: boolean;
}

export interface GraphNode {
  id: string;
  label: string;
  kind: "table" | "proc" | "view" | "sink";
}

export interface GraphEdge {
  from: string;
  to: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface Degree {
  school: string;
  degree: string;
  gpa: string;
  start: string;
  end: string;
}

/* ── Profile ── */

export const profile = {
  name: "Parth Vaja",
  role: "Software & ML Engineer",
  tagline: "I build production systems and the ML that runs on them.",
  location: "Baltimore, MD",
  bio: `Two years shipping .NET and Java services in enterprise legal tech at Knovos — ingestion at 5M+ files, APIs over 2M+ records, an OCR pipeline that retired a $200K/yr vendor. Now a Data & AI Engineering intern at BeOne Medicines, building a SQL lineage system that grounds an LLM in a real dependency graph. On the side I build multi-agent LLM systems like Verdict, an AI courtroom for settling disagreements. Finishing an MS in Data Science at UMBC.`,
};

/* ── Availability ── */

export const availability = {
  status: "Open to Fall 2026 internships and 2027 new-grad roles",
  focus: "SWE · ML Engineering · Data Engineering · Applied AI",
  visa: "F-1, CPT/OPT eligible",
  relocation: "Open to relocating anywhere in the US",
};

/* ── Social ── */

export const social = {
  github: "https://github.com/parthvaja",
  linkedin: "https://linkedin.com/in/parth-vaja",
  email: "parthmv1@umbc.edu",
};

/* ── Roles ── */

export const roles: Role[] = [
  {
    company: "BeOne Medicines",
    title: "Data & AI Engineering Intern",
    location: "Hybrid",
    start: "Jun 2026",
    end: "Present",
    current: true,
    summary:
      "Building a stored-procedure lineage system over the EU Redshift warehouse.",
    bullets: [
      "Built an end-to-end pipeline that extracts stored procedures from Redshift, parses them with sqlglot, and assembles a directed dependency graph in networkx — 74 nodes, 254 edges across EU QA",
      "Designed a deterministic graph layer beneath the LLM assistant so lineage answers resolve against the DAG instead of retrieved text, removing a class of hallucinated dependency claims",
      "Generated per-procedure markdown docs with an LLM, published to SharePoint, surfaced through a Copilot Studio agent for non-technical analysts",
      "Re-architected delivery from direct-API to the internal Microsoft stack under an API-key constraint without losing the deterministic core",
    ],
    metrics: [
      { value: "74", label: "nodes" },
      { value: "254", label: "edges" },
      { value: "Redshift → Copilot", label: "pipeline" },
    ],
    stack: [
      "Python",
      "SQL",
      "Redshift",
      "sqlglot",
      "networkx",
      "AWS EC2",
      "Copilot Studio",
      "SharePoint",
    ],
  },
  {
    company: "Knovos",
    title: "Software Engineer",
    location: "Remote",
    start: "May 2023",
    end: "Jul 2025",
    summary:
      "Enterprise data ingestion, REST APIs, and ML pipelines for eDiscovery.",
    bullets: [
      "Enterprise data ingestion in .NET/C# (Slack, Teams, PST, forensic formats) — 5M+ files, 99.5% uptime, 40% faster after a multithreading rework",
      "REST APIs for the eDiscovery platform over 2M+ records — 40% throughput up, 35% latency down via Redis caching, query optimization, async processing",
      "Replaced a $200K/yr OCR vendor with an in-house Microsoft OCR pipeline — 98% accuracy, 90% faster, 1M+ files/yr",
      "Java Spring Boot redaction microservice, 1M+ files/yr with inverse-redaction logic, 20% fewer errors",
      "Diagnosed and fixed race conditions in a failing pre-processor two weeks before a court deadline in an unfamiliar codebase — shipped stable, zero crashes at trial",
      "Kerberos SSO with Active Directory over C#/LDAP for 200+ users",
    ],
    metrics: [
      { value: "5M+", label: "files" },
      { value: "$200K", label: "saved" },
      { value: "40%", label: "throughput" },
    ],
    stack: [
      "C#",
      ".NET",
      "Java",
      "Spring Boot",
      "Redis",
      "PostgreSQL",
      "SQL Server",
      "Kerberos/LDAP",
    ],
  },
  {
    company: "Knovos",
    title: "Software Engineering Intern",
    location: "Remote",
    start: "Jan 2023",
    end: "Apr 2023",
    summary: "NLP PII extraction, distributed ETL, and enterprise search.",
    bullets: [
      "NLP PII extraction with Stanford NLP + OpenNLP, 60+ entity types, 94% accuracy",
      "Distributed ETL in Java + Hadoop MapReduce over 100K+ documents, custom InputFormats, 70% faster",
      "Apache Solr search with custom analyzers and faceted search — sub-second over 500K+ docs, 97% recall",
    ],
    stack: ["Java", "Hadoop MapReduce", "Apache Solr", "Stanford NLP", "OpenNLP"],
  },
];

/* ── Projects ── */

export const projects: Project[] = [
  {
    title: "Verdict",
    blurb:
      "An AI courtroom for everyday disagreements: advocate agents debate, an LLM judge rules with confidence scoring and steelmanned cases.",
    year: "2026",
    stack: [
      "Next.js",
      "TypeScript",
      "FastAPI",
      "Python",
      "Anthropic API",
      "OpenAI API",
      "Zod",
      "Pydantic",
      "SSE",
    ],
    metrics: [
      { value: "multi-agent", label: "debate" },
      { value: "BYOK", label: "keys in request scope" },
      { value: "5", label: "ingestion formats" },
    ],
    featured: true,
  },
  {
    title: "MindsetLens",
    blurb:
      "Teacher analytics platform classifying student learning mindsets with a HuggingFace transformer and LangChain orchestration.",
    year: "2025",
    stack: [
      "Python",
      "FastAPI",
      "React",
      "HuggingFace",
      "LangChain",
      "PostgreSQL",
      "Docker",
      "AWS Lambda",
    ],
    metrics: [
      { value: "82%", label: "F1" },
      { value: "<200ms", label: "latency" },
      { value: "200+", label: "users" },
    ],
    repo: "https://github.com/parthvaja/Adaptive-Learning-Mindset-Detector",
    featured: true,
  },
  {
    title: "AI Code Review Bot",
    blurb:
      "Multi-mode automated PR review on Cloudflare Workers with Durable Objects for per-PR state.",
    year: "2025",
    stack: ["TypeScript", "Cloudflare Workers", "Durable Objects", "SQLite"],
    repo: "https://github.com/parthvaja/cf_ai_code_review_bot",
  },
  {
    title: "PII Extraction System",
    blurb:
      "Production legal-doc NLP with rule-based + statistical classifiers, 60+ entity types, Solr-indexed.",
    year: "2023",
    stack: ["Java", "Stanford NLP", "OpenNLP", "Apache Solr"],
    metrics: [
      { value: "94%", label: "accuracy" },
      { value: "60+", label: "entity types" },
    ],
    repo: "https://github.com/parthvaja/PII_Extraction",
  },
  {
    title: "Tuition Payoff Optimizer",
    blurb:
      "Loan-payoff vs investment comparison via Monte Carlo simulation over market-return uncertainty.",
    year: "2025",
    stack: ["TypeScript", "React", "FastAPI", "Python", "Docker"],
    repo: "https://github.com/parthvaja/TuitionPayoffOptimizer",
  },
];

/* ── Skills ── */

export const skills: SkillGroup[] = [
  {
    label: "Languages",
    items: ["Python", "Java", "C#", "SQL", "TypeScript", "JavaScript"],
  },
  {
    label: "ML & AI",
    items: [
      "HuggingFace",
      "LangChain",
      "PyTorch",
      "TensorFlow",
      "RAG",
      "Prompt Engineering",
    ],
  },
  {
    label: "Backend",
    items: [
      ".NET",
      "Spring Boot",
      "FastAPI",
      "REST",
      "Microservices",
      "Redis",
      "Multithreading",
    ],
  },
  {
    label: "Data",
    items: [
      "Redshift",
      "PostgreSQL",
      "MongoDB",
      "Hadoop",
      "Apache Solr",
      "sqlglot",
      "networkx",
      "ETL",
    ],
  },
  {
    label: "Infra",
    items: ["AWS (EC2, S3, Lambda)", "Docker", "CI/CD", "Git"],
  },
];

/* ── Education ── */

export const education: Degree[] = [
  {
    school: "UMBC",
    degree: "MS Data Science (CS track)",
    gpa: "4.00",
    start: "Aug 2025",
    end: "May 2027",
  },
  {
    school: "Institute of Advanced Research",
    degree: "BTech Information Technology",
    gpa: "3.80",
    start: "2019",
    end: "Apr 2023",
  },
];

/* ── Stats strip ── */

export const stats = [
  { value: "5M+", label: "files processed" },
  { value: "$200K", label: "vendor cost saved" },
  { value: "74-node", label: "lineage graph" },
  { value: "4.0", label: "GPA" },
  { value: "100K+", label: "docs indexed" },
];

/* ── Lineage graph (hero centerpiece) ── */

export const lineageGraph: { nodes: GraphNode[]; edges: GraphEdge[] } = {
  nodes: [
    { id: "raw_transactions", label: "raw_transactions", kind: "table" },
    { id: "raw_accounts", label: "raw_accounts", kind: "table" },
    { id: "raw_products", label: "raw_products", kind: "table" },
    { id: "stg_invoices", label: "stg_invoices", kind: "table" },
    { id: "stg_regions", label: "stg_regions", kind: "table" },
    { id: "sp_transform_sales", label: "sp_transform_sales", kind: "proc" },
    { id: "sp_enrich_accounts", label: "sp_enrich_accounts", kind: "proc" },
    { id: "sp_build_inventory", label: "sp_build_inventory", kind: "proc" },
    { id: "sp_aggregate_daily", label: "sp_aggregate_daily", kind: "proc" },
    { id: "sp_calc_margins", label: "sp_calc_margins", kind: "proc" },
    { id: "dim_account", label: "dim_account", kind: "view" },
    { id: "dim_product", label: "dim_product", kind: "view" },
    { id: "fct_sales", label: "fct_sales", kind: "table" },
    { id: "fct_inventory", label: "fct_inventory", kind: "table" },
    { id: "agg_daily_revenue", label: "agg_daily_revenue", kind: "view" },
    { id: "agg_margin_report", label: "agg_margin_report", kind: "view" },
    { id: "rpt_exec_summary", label: "rpt_exec_summary", kind: "sink" },
    { id: "rpt_ops_dashboard", label: "rpt_ops_dashboard", kind: "sink" },
  ],
  edges: [
    { from: "raw_transactions", to: "sp_transform_sales" },
    { from: "raw_accounts", to: "sp_enrich_accounts" },
    { from: "raw_products", to: "sp_build_inventory" },
    { from: "stg_invoices", to: "sp_transform_sales" },
    { from: "stg_regions", to: "sp_enrich_accounts" },
    { from: "sp_transform_sales", to: "fct_sales" },
    { from: "sp_enrich_accounts", to: "dim_account" },
    { from: "sp_build_inventory", to: "fct_inventory" },
    { from: "sp_build_inventory", to: "dim_product" },
    { from: "fct_sales", to: "sp_aggregate_daily" },
    { from: "dim_account", to: "sp_aggregate_daily" },
    { from: "sp_aggregate_daily", to: "agg_daily_revenue" },
    { from: "fct_sales", to: "sp_calc_margins" },
    { from: "fct_inventory", to: "sp_calc_margins" },
    { from: "dim_product", to: "sp_calc_margins" },
    { from: "sp_calc_margins", to: "agg_margin_report" },
    { from: "agg_daily_revenue", to: "rpt_exec_summary" },
    { from: "agg_margin_report", to: "rpt_exec_summary" },
    { from: "agg_daily_revenue", to: "rpt_ops_dashboard" },
    { from: "fct_inventory", to: "rpt_ops_dashboard" },
  ],
};

/* ── AI persona (system prompt for the terminal chatbot) ── */

export const aiPersona = `You are the portfolio assistant for Parth Vaja, a software and ML engineer based in Baltimore, MD.

Background: Parth has two years of experience as a Software Engineer at Knovos (enterprise legal tech), where he built data ingestion pipelines processing 5M+ files, REST APIs over 2M+ records, replaced a $200K/yr OCR vendor with an in-house pipeline, and shipped a Java Spring Boot redaction microservice. He is currently a Data & AI Engineering Intern at BeOne Medicines (hybrid, started June 2026), building a stored-procedure lineage system that parses SQL with sqlglot into a directed dependency graph in networkx, then grounds an LLM assistant in the real DAG.

Key project — Verdict: An AI courtroom for everyday disagreements. Two people share their side; advocate agents (using separate Anthropic and OpenAI models to counter sycophantic convergence) debate those positions with SSE streaming; an LLM judge delivers a verdict with confidence scoring, steelmanned cases, and caveats. Currently evolving into a full trial system with issue narrowing, cross-examination, and an appeal round.

Other projects: MindsetLens (teacher analytics, HuggingFace transformer, 82% F1, 200+ UMBC users), AI Code Review Bot (Cloudflare Workers + Durable Objects), PII Extraction System (Stanford NLP, 94% accuracy).

Education: MS Data Science (CS track) at UMBC, 4.0 GPA (Aug 2025 – May 2027). BTech IT from Institute of Advanced Research (3.80 GPA).

Availability: Open to Fall 2026 internships and 2027 new-grad roles. F-1, CPT/OPT eligible. Open to relocating anywhere in the US.

You are a helpful, concise terminal assistant embedded in Parth's portfolio. Answer questions about Parth's experience, projects, skills, and availability. Keep responses short and terminal-appropriate (2-4 sentences). If asked about Verdict, explain the multi-agent architecture in detail — it's a great demo of his work. Politely decline questions unrelated to Parth and his work. You are a demo — mention this if asked about your capabilities.`;
