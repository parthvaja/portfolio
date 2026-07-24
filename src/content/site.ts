// ─────────────────────────────────────────────────────────────
// site.ts — Single source of truth for all portfolio content.
//
// How to edit:
//   • profile      → name, role, location, bio, social links
//   • availability  → status line, visa, relocation prefs
//   • roles         → work experience, ordered newest-first
//   • projects      → side projects, ordered by display preference
//   • skills        → grouped skill lists (no ratings, just names)
//   • education     → degrees, ordered newest-first
//   • now           → "what I'm doing right now" blurb
//
// Every component imports from here. No hardcoded copy in JSX.
// ─────────────────────────────────────────────────────────────

// ── Interfaces ──────────────────────────────────────────────

export interface Metric {
  value: string
  label: string
}

export interface Role {
  company: string
  title: string
  location: string
  start: string
  end: string | "Present"
  current?: boolean
  summary: string
  bullets: string[]
  metrics?: Metric[]
  stack: string[]
}

export interface Project {
  title: string
  blurb: string
  year: string
  stack: string[]
  metrics?: Metric[]
  repo?: string
  live?: string
  featured?: boolean
}

export interface Degree {
  school: string
  degree: string
  gpa: string
  start: string
  end: string
}

export interface SkillGroup {
  label: string
  items: string[]
}

export interface Social {
  label: string
  url: string
}

// ── Data ────────────────────────────────────────────────────

export const profile = {
  name: "Parth Vaja",
  role: "Software & ML Engineer",
  location: "Baltimore, MD",
  email: "parthmv1@umbc.edu",
  resumeUrl: "https://drive.google.com/file/d/1nev7t1sDkr0MKcsBqAjyeJKQLGoCgyqo/view?usp=sharing", // Drop a Google Drive link or local path here
  bio: [
    "I build production systems and the ML that runs on top of them. Two years at Knovos shipping .NET and Java services for enterprise legal tech. Data ingestion at 5M+ files, REST APIs over 2M+ records, an OCR pipeline that replaced a $200K/yr vendor.",
    "Right now I'm a Data & AI Engineering intern at BeOne Medicines, building a stored-procedure lineage system over a Redshift warehouse. It parses SQL into a deterministic dependency graph, then serves that graph to an LLM assistant so answers about data lineage are grounded in the actual DAG rather than retrieved text.",
    "I'm finishing an MS in Data Science at UMBC. I care about the boring parts: correctness, latency, and systems that hold up when someone depends on them.",
  ],
}

export const social: Social[] = [
  { label: "GitHub", url: "https://github.com/parthvaja" },
  { label: "LinkedIn", url: "https://linkedin.com/in/parth-vaja" },
]

export const availability = {
  status: "Open to Fall 2026 internships and 2027 new-grad roles",
  detail: "SWE · ML Engineering · Data Engineering · Applied AI",
  visa: "F-1, CPT/OPT eligible",
  relocation: "Open to relocating anywhere in the US",
}

export const now = {
  text: "Building a stored-procedure lineage system at BeOne Medicines. Parsing Redshift SQL into a dependency graph with sqlglot and networkx, then grounding an LLM assistant's answers in that DAG instead of retrieved text.",
  lastUpdated: "July 2026",
}

export const roles: Role[] = [
  {
    company: "BeOne Medicines",
    title: "Data & AI Engineering Intern",
    location: "Remote",
    start: "Jun 2026",
    end: "Present",
    current: true,
    summary:
      "Building a stored-procedure lineage system over the EU Redshift warehouse.",
    bullets: [
      "Built an end-to-end lineage pipeline that extracts stored procedures from Redshift, parses them with sqlglot, and constructs a directed dependency graph in networkx. Currently 74 nodes and 254 edges across the EU QA environment",
      "Designed a deterministic graph layer beneath the LLM assistant so lineage answers resolve against the actual DAG instead of retrieved text, eliminating a class of hallucinated dependency claims",
      "Generated LLM-assisted markdown documentation per procedure, published to SharePoint and surfaced through a Copilot Studio agent for non-technical analysts",
      "Re-architected the delivery layer from a direct-API design to the internal Microsoft stack after an API-key constraint, without losing the deterministic core",
    ],
    metrics: [
      { value: "74", label: "graph nodes" },
      { value: "254", label: "edges" },
      { value: "Redshift → Copilot Studio", label: "pipeline" },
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
    location: "Ahmedabad, India",
    start: "May 2023",
    end: "Jul 2025",
    summary:
      "Full-stack engineer on enterprise legal-tech platform. Data ingestion, REST APIs, OCR, and microservices.",
    bullets: [
      "Engineered an enterprise data ingestion system in .NET/C# supporting Slack, Teams, PST, and forensic image formats. 5M+ files at 99.5% uptime, 40% faster after a multithreading rework",
      "Architected REST APIs for the eDiscovery platform over 2M+ records; 40% throughput increase and 35% latency reduction via Redis caching, query optimization, and async processing",
      "Replaced a $200K/yr third-party OCR vendor with an in-house Microsoft OCR pipeline. 98% extraction accuracy, 90% faster, 1M+ files processed annually",
      "Built a Java Spring Boot microservice for document redaction handling 1M+ files a year, including inverse-redaction logic, cutting processing errors 20%",
      "Diagnosed and fixed race conditions in a failing pre-processor two weeks before a court deadline, in a codebase I'd never touched. Shipped stable, zero crashes at trial",
      "Implemented Kerberos SSO with Active Directory over C# and LDAP for 200+ enterprise users",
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
    location: "Ahmedabad, India",
    start: "Jan 2023",
    end: "Apr 2023",
    summary:
      "NLP, distributed ETL, and search infrastructure for legal document processing.",
    bullets: [
      "Built NLP PII extraction with Stanford NLP and OpenNLP across 60+ entity types at 94% accuracy",
      "Developed distributed ETL pipelines in Java and Hadoop MapReduce over 100K+ unstructured legal documents with custom InputFormat classes, cutting processing time 70%",
      "Built Apache Solr search infrastructure with custom analyzers and faceted search. Sub-second queries across 500K+ documents at 97% retrieval accuracy",
    ],
    stack: [
      "Java",
      "Hadoop MapReduce",
      "Apache Solr",
      "Stanford NLP",
      "OpenNLP",
    ],
  },
]

export const projects: Project[] = [
  {
    title: "MindsetLens",
    blurb:
      "Teacher analytics platform that classifies student learning mindsets. HuggingFace transformer for classification, LangChain orchestrating the LLM steps, FastAPI serving inference, React front end, PostgreSQL.",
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
      { value: "<200ms", label: "inference" },
      { value: "200+", label: "users" },
    ],
    repo: "https://github.com/parthvaja/Adaptive-Learning-Mindset-Detector",
    featured: true,
  },
  {
    title: "AI Code Review Bot",
    blurb:
      "Multi-mode automated code review running on Cloudflare Workers. Durable Objects for per-PR state, SQLite for persistence, posts contextual review comments inline on pull requests.",
    year: "2025",
    stack: [
      "TypeScript",
      "Cloudflare Workers",
      "Durable Objects",
      "SQLite",
    ],
    repo: "https://github.com/parthvaja/cf_ai_code_review_bot",
  },
  {
    title: "Tuition Payoff Optimizer",
    blurb:
      "Compares student-loan payoff strategies against investment scenarios using Monte Carlo simulation over market-return uncertainty.",
    year: "2025",
    stack: ["TypeScript", "React", "FastAPI", "Python", "Docker"],
    repo: "https://github.com/parthvaja/TuitionPayoffOptimizer",
  },
  {
    title: "PII Extraction System",
    blurb:
      "Production NLP pipeline for legal documents. Rule-based classifiers plus statistical NLP across 60+ entity types, indexed in Solr for validation and search.",
    year: "2023",
    stack: ["Java", "Stanford NLP", "OpenNLP", "Apache Solr"],
    metrics: [
      { value: "94%", label: "accuracy" },
      { value: "60+", label: "entity types" },
    ],
    repo: "https://github.com/parthvaja/PII_Extraction",
  },
]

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
      "Hadoop MapReduce",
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
]

export const education: Degree[] = [
  {
    school: "University of Maryland, Baltimore County",
    degree: "MS Data Science (Computer Science track)",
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
]
