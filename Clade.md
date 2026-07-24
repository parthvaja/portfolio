# Portfolio Redesign — Claude Code Task Brief

## 0. Context

This repo contains an existing Next.js 15 portfolio (App Router, TypeScript, Tailwind, Framer Motion). It was built in a **maximalist dark-cinematic** style: gradient display type, animated particle canvas, Aceternity spotlight, tubelight pill navbar, rainbow mouse-tracked card glows, three competing accent colours.

**We are redesigning it to be minimalist and restrained.** The content is also stale — it advertises Summer 2026 internships and omits my current role.

Read the existing codebase first (`app/`, `components/`, `lib/utils.ts`) before changing anything, so you know what to keep, refactor, and delete.

---

## 1. Goal

Three things, in this order:

1. **Extract all content into a single editable config file** so I can update copy, metrics, jobs, and projects without touching a component.
2. **Rebuild the visual design as minimalist** — the current design is loud; the new one should look expensive and quiet.
3. **Update all content** to reflect my current internship and my actual 2026/2027 job search.

---

## 2. Design direction

Reference points: Linear, Vercel, Rauno Freiberg's site, Emil Kowalski, Paco Coursey. Quiet confidence, not spectacle.

### Remove entirely
- Tubelight navbar (`components/ui/tubelight-navbar.tsx`)
- GlowingEffect rainbow border cards (`components/ui/glowing-effect.tsx`)
- Aceternity Spotlight (`components/ui/spotlight.tsx`)
- Particle canvas / animated node graph
- Spline / any 3D robot (`components/ui/splite.tsx`, and drop `@splinetool/*` from package.json)
- The animated wavy SVG underline on headings
- Gradient-filled display text (`.text-gradient`)
- `clip-skew` polygon buttons
- Animated skill percentage bars

Uninstall unused packages afterwards and delete dead files. Don't leave orphans.

### Palette — one accent, not three

```
--bg            #0A0A0A   /* warm near-black, not blue-black */
--bg-subtle     #111111
--border        #1F1F1F   /* hairline, 1px, never thicker */
--text          #EDEDED
--text-muted    #8A8A8A
--text-faint    #5A5A5A
--accent        #E8734A   /* single warm accent, used sparingly */
```

The accent appears in roughly five places on the whole page. If it's everywhere, it's decoration; if it's rare, it's emphasis. Use `--text` and `--text-muted` for nearly everything.

Ship a light theme too, mapped from the same tokens, with a small toggle in the header. Persist the choice.

### Typography

- **Display / headings:** a clean grotesk — Geist, Inter Tight, or Söhne-alike. Weight 500–600, never 800.
- **Body:** same family, weight 400, `text-[15px]`, `leading-[1.7]`.
- **Metadata, dates, metrics:** a mono — Geist Mono or JetBrains Mono, `text-xs`, `tracking-tight`.
- **Type scale, tight:** h1 `clamp(2rem, 4vw, 3rem)` · h2 `1.5rem` · h3 `1.05rem` · body `0.9375rem` · meta `0.75rem`. Nothing bigger than h1.
- No letter-spacing on headings. Mono labels get `tracking-[0.02em]` at most — drop the `0.25em` wide-tracked uppercase treatment used everywhere currently.

### Layout

- Single column, max-width `640px` for prose sections, `860px` for the grid sections. Centered.
- Vertical rhythm does the work: `py-20` between sections, `space-y-3` inside lists.
- Hairline `1px` dividers instead of cards where possible. If a card is needed, it's `border border-[--border] rounded-lg`, no shadow, no gradient, no glow.
- Generous negative space. When in doubt, remove an element rather than shrink it.

### Motion

Restrained. Every animation should be barely noticeable but felt.

- Reveal: `opacity 0 → 1`, `y 8px → 0`, `duration 0.4s`, `ease [0.16, 1, 0.3, 1]`
- Stagger: `0.04s` between siblings, not `0.15s`
- Hover: `opacity` or `color` transitions at `150ms`. No lift, no scale, no glow.
- Keep exactly one signature motion moment — the hero intro. Everything else is a quiet fade.
- Respect `prefers-reduced-motion`: disable all transforms, keep opacity.

---

## 3. Content architecture — the part that matters most

Create `content/site.ts` as the **single source of truth**. Every string rendered anywhere on the site comes from here. No hardcoded copy in components.

Give it exported TypeScript interfaces so my edits are type-checked and autocomplete works:

```ts
export interface Metric   { value: string; label: string }
export interface Role     {
  company: string
  title: string
  location: string
  start: string           // "May 2023"
  end: string | "Present"
  current?: boolean
  summary: string         // one line, shown collapsed
  bullets: string[]
  metrics?: Metric[]
  stack: string[]
}
export interface Project  {
  title: string
  blurb: string
  year: string
  stack: string[]
  metrics?: Metric[]
  repo?: string
  live?: string
  featured?: boolean
}
export interface Degree   { school: string; degree: string; gpa: string; start: string; end: string }
export interface SkillGroup { label: string; items: string[] }
```

Then export the data objects: `profile`, `availability`, `roles`, `projects`, `skills`, `education`, `social`.

Rules for this file:
- Every component imports from `@/content/site` — zero literal copy in JSX.
- Order arrays in display order; components map, they don't sort or filter by hardcoded index.
- Optional fields must render gracefully when absent (no empty metric rows, no orphan borders).
- Add a short comment block at the top explaining how to edit each section.

---

## 4. Content to put in it

### Profile

```
name        Parth Vaja
role        Software & ML Engineer
location    Baltimore, MD
email       parthmv1@umbc.edu
github      https://github.com/parthvaja
linkedin    https://linkedin.com/in/parth-vaja
```

**Bio** (three short paragraphs, no hype adjectives):

> I build production systems and the ML that runs on top of them. Two years at Knovos shipping .NET and Java services for enterprise legal tech — data ingestion at 5M+ files, REST APIs over 2M+ records, an OCR pipeline that replaced a $200K/yr vendor.
>
> Right now I'm a Data & AI Engineering intern at BeOne Medicines, building a stored-procedure lineage system over a Redshift warehouse. It parses SQL into a deterministic dependency graph, then serves that graph to an LLM assistant — so answers about data lineage are grounded in the actual DAG rather than retrieved text.
>
> I'm finishing an MS in Data Science at UMBC. I care about the boring parts: correctness, latency, and systems that hold up when someone depends on them.

### Availability (drives the status line + contact section)

```
status      Open to Fall 2026 internships and 2027 new-grad roles
detail      SWE · ML Engineering · Data Engineering · Applied AI
visa        F-1, CPT/OPT eligible
relocation  Open to relocating anywhere in the US
```

Note: the current site says "Summer 2026" — that window has passed. Replace every instance.

### Roles

**1 — BeOne Medicines** *(current)*
```
title     Data & AI Engineering Intern
team      EU Commercial Data
location  Remote / <TODO: confirm office>
start     <TODO: confirm — e.g. "May 2026">
end       Present
current   true
```
Summary: Building a stored-procedure lineage system over the EU Redshift warehouse.

Bullets:
- Built an end-to-end lineage pipeline that extracts stored procedures from Redshift, parses them with `sqlglot`, and constructs a directed dependency graph in `networkx` — currently 74 nodes and 254 edges across the EU QA environment
- Designed a deterministic graph layer beneath the LLM assistant so lineage answers resolve against the actual DAG instead of retrieved text, eliminating a class of hallucinated dependency claims
- Generated LLM-assisted markdown documentation per procedure, published to SharePoint and surfaced through a Copilot Studio agent for non-technical analysts
- Re-architected the delivery layer from a direct-API design to the internal Microsoft stack after an API-key constraint, without losing the deterministic core

Metrics: `74 graph nodes` · `254 edges` · `Redshift → Copilot Studio`
Stack: Python, SQL, Redshift, sqlglot, networkx, AWS EC2, Copilot Studio, SharePoint

**2 — Knovos** — Software Engineer, May 2023 – Jul 2025, Full-time

- Engineered an enterprise data ingestion system in .NET/C# supporting Slack, Teams, PST, and forensic image formats — 5M+ files at 99.5% uptime, 40% faster after a multithreading rework
- Architected REST APIs for the eDiscovery platform over 2M+ records; 40% throughput increase and 35% latency reduction via Redis caching, query optimization, and async processing
- Replaced a $200K/yr third-party OCR vendor with an in-house Microsoft OCR pipeline — 98% extraction accuracy, 90% faster, 1M+ files processed annually
- Built a Java Spring Boot microservice for document redaction handling 1M+ files a year, including inverse-redaction logic, cutting processing errors 20%
- Diagnosed and fixed race conditions in a failing pre-processor two weeks before a court deadline, in a codebase I'd never touched — shipped stable, zero crashes at trial
- Implemented Kerberos SSO with Active Directory over C# and LDAP for 200+ enterprise users

Metrics: `5M+ files` · `$200K saved` · `40% throughput`
Stack: C#, .NET, Java, Spring Boot, Redis, PostgreSQL, SQL Server, Kerberos/LDAP

**3 — Knovos** — Software Engineering Intern, Jan 2023 – Apr 2023

- Built NLP PII extraction with Stanford NLP and OpenNLP across 60+ entity types at 94% accuracy
- Developed distributed ETL pipelines in Java and Hadoop MapReduce over 100K+ unstructured legal documents with custom InputFormat classes, cutting processing time 70%
- Built Apache Solr search infrastructure with custom analyzers and faceted search — sub-second queries across 500K+ documents at 97% retrieval accuracy

Stack: Java, Hadoop MapReduce, Apache Solr, Stanford NLP, OpenNLP

### Projects

**MindsetLens** — 2025 — *featured*
Teacher analytics platform that classifies student learning mindsets. HuggingFace transformer for classification, LangChain orchestrating the LLM steps, FastAPI serving inference, React front end, PostgreSQL. Deployed and used by 200+ UMBC students.
Metrics: `82% F1` · `<200ms inference` · `200+ users`
Stack: Python, FastAPI, React, HuggingFace, LangChain, PostgreSQL, Docker, AWS Lambda
Repo: https://github.com/parthvaja/Adaptive-Learning-Mindset-Detector

**AI Code Review Bot** — 2025
Multi-mode automated code review running on Cloudflare Workers. Durable Objects for per-PR state, SQLite for persistence, posts contextual review comments inline on pull requests.
Stack: TypeScript, Cloudflare Workers, Durable Objects, SQLite
Repo: https://github.com/parthvaja/cf_ai_code_review_bot

**Tuition Payoff Optimizer** — 2025
Compares student-loan payoff strategies against investment scenarios using Monte Carlo simulation over market-return uncertainty. FastAPI backend, React/TypeScript front end.
Stack: TypeScript, React, FastAPI, Python, Docker
Repo: https://github.com/parthvaja/TuitionPayoffOptimizer

**PII Extraction System** — 2023
Production NLP pipeline for legal documents. Rule-based classifiers plus statistical NLP across 60+ entity types, indexed in Solr for validation and search.
Metrics: `94% accuracy` · `60+ entity types`
Stack: Java, Stanford NLP, OpenNLP, Apache Solr
Repo: https://github.com/parthvaja/PII_Extraction

Include a "See all on GitHub" text link at the end of the list rather than padding with weaker projects.

### Skills — plain text lists, no bars, no percentages

```
Languages     Python · Java · C# · SQL · TypeScript · JavaScript
ML & AI       HuggingFace · LangChain · PyTorch · TensorFlow · RAG · Prompt engineering
Backend       .NET · Spring Boot · FastAPI · REST · Microservices · Redis · Multithreading
Data          Redshift · PostgreSQL · MongoDB · Hadoop MapReduce · Apache Solr · sqlglot · networkx · ETL
Infra         AWS (EC2, S3, Lambda) · Docker · CI/CD · Git
```

### Education

```
UMBC — MS Data Science (Computer Science track) — 4.00 GPA — Aug 2025 – May 2027
Institute of Advanced Research — BTech Information Technology — 3.80 GPA — 2019 – Apr 2023
```

---

## 5. Section spec

Order: **Header · Hero · Now · Experience · Projects · Skills · Education · Contact**

**Header** — sticky, transparent, `backdrop-blur` on scroll. Left: `Parth Vaja` in body weight, not a logo. Right: three or four lowercase text links, theme toggle. No pills, no buttons, no borders.

**Hero** — name, one-line role, the three-paragraph bio, a single status line. No giant type, no visual on the right. One CTA as a text link with an arrow: `Get in touch →`. This is the signature motion moment — a clean staggered fade-in, nothing else on the page animates this deliberately.

**Now** — a short block, 2–3 sentences, on what I'm building at BeOne this month. Give it a `lastUpdated` field in the config so it reads as deliberately maintained.

**Experience** — no timeline rail, no dots, no glowing markers. Each role: company and title on one line, dates right-aligned in mono, then bullets. Divide roles with a hairline rule. Current role gets a small accent dot before the company name — the only accent in this section.

**Projects** — a list, not a grid of cards. Each row: title, one-line blurb, year in mono on the right, stack as plain comma-separated muted text, repo link. Row hover raises text from muted to full. If you use cards at all, keep them borderless.

**Skills** — label column, comma-separated values. Two columns on desktop, one on mobile. No bars, no ratings.

**Education** — two lines. School, degree, dates. That's it.

**Contact** — email as a large text link, then GitHub and LinkedIn beneath. Availability line above. No form.

**Footer** — one line, muted, mono: name, year, and the stack the site is built with.

---

## 6. Technical constraints

- Next.js 15 App Router, TypeScript strict, Tailwind, Framer Motion. Keep the existing setup — this is a refactor, not a re-init.
- `app/page.tsx` needs `"use client"` **only** if it passes component references as props. Prefer keeping it a Server Component and marking individual interactive leaves as client. If nothing needs it, remove the directive.
- Fonts via `next/font/google` with `display: "swap"` and CSS variables. Don't add `<link>` tags.
- No `localStorage` for anything except the theme preference, and guard it for SSR.
- Add proper metadata: title, description, OG tags, and a `metadataBase`.
- Semantic HTML — `<header>`, `<main>`, `<section>`, `<article>`, `<footer>`. Headings in order, no skipped levels.
- Every interactive element reachable and visible on keyboard focus. Real `:focus-visible` rings.
- Colour contrast at AA for body text against both themes.
- Run `npm run build` and `npx tsc --noEmit` when you're done. Both must pass clean.

---

## 7. Order of work

1. Read the existing codebase and list what you're deleting.
2. Create `content/site.ts` with interfaces and all data above.
3. Rewrite the token layer — `tailwind.config.ts` and `globals.css` — for the new palette, type scale, and light/dark themes.
4. Rebuild sections one at a time, each pulling from `content/site.ts`.
5. Delete dead components and uninstall unused packages.
6. Build, typecheck, and give me a summary of what changed.

Work incrementally and show me each section as you finish it rather than rewriting everything in one pass.

---

## 8. Open items — ask me, don't guess

- BeOne internship start date and whether the location should read Remote, Hybrid, or a specific office
- Whether the BeOne repo is public and can be linked, or whether it stays unlinked
- Whether you want a resume PDF download link in the header, and which of the two resume variants it points to
- Any project you'd rather cut from the four listed