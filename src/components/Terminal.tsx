"use client";

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from "react";
import { motion, useInView } from "framer-motion";
import { profile, social, availability, roles, projects, skills, education } from "@/content/site";

/* ── Types ── */

interface TerminalLine {
  type: "input" | "output" | "error" | "streaming";
  content: string;
}

/* ── Local command handlers ── */

const BANNER = `
  ____            _   _      __     __    _
 |  _ \\ __ _ _ __| |_| |__   \\ \\   / /_ _(_) __ _
 | |_) / _\` | '__| __| '_ \\   \\ \\ / / _\` | |/ _\` |
 |  __/ (_| | |  | |_| | | |   \\ V / (_| | | (_| |
 |_|   \\__,_|_|   \\__|_| |_|    \\_/ \\__,_| |\\__,_|
                                        _/ |
                                       |__/
Welcome to Parth's terminal. Type 'help' for commands.
`;

function formatHelp(): string {
  return `Available commands:
  help        — Show this help message
  about       — About Parth
  projects    — List projects
  experience  — Work experience
  skills      — Technical skills
  education   — Education
  contact     — Contact info
  clear       — Clear terminal
  ai <msg>    — Ask the AI about Parth (e.g. ai tell me about Verdict)`;
}

function formatAbout(): string {
  return `${profile.name} — ${profile.role}
${profile.tagline}
${profile.location}

${profile.bio}

${availability.status}
${availability.focus}`;
}

function formatProjects(): string {
  return projects
    .map(
      (p) =>
        `${p.featured ? "★ " : "  "}${p.title} (${p.year})
    ${p.blurb}
    Stack: ${p.stack.join(", ")}${p.repo ? `\n    Repo: ${p.repo}` : ""}`
    )
    .join("\n\n");
}

function formatExperience(): string {
  return roles
    .map(
      (r) =>
        `${r.company} — ${r.title}
    ${r.start} – ${r.end} · ${r.location}
    ${r.summary}
    ${r.bullets.map((b) => `  • ${b}`).join("\n    ")}`
    )
    .join("\n\n");
}

function formatSkills(): string {
  return skills
    .map((g) => `${g.label}: ${g.items.join(", ")}`)
    .join("\n");
}

function formatEducation(): string {
  return education
    .map((d) => `${d.school} — ${d.degree} — GPA: ${d.gpa} (${d.start} – ${d.end})`)
    .join("\n");
}

function formatContact(): string {
  return `Email:    ${social.email}
GitHub:   ${social.github}
LinkedIn: ${social.linkedin}

${availability.status}
${availability.visa}`;
}

const LOCAL_COMMANDS: Record<string, () => string> = {
  help: formatHelp,
  about: formatAbout,
  projects: formatProjects,
  experience: formatExperience,
  skills: formatSkills,
  education: formatEducation,
  contact: formatContact,
};

/* ── Terminal Component ── */

export function Terminal() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-100px" });

  const [lines, setLines] = useState<TerminalLine[]>([
    { type: "output", content: BANNER },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isStreaming, setIsStreaming] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const addLine = useCallback((line: TerminalLine) => {
    setLines((prev) => [...prev, line]);
  }, []);

  const handleAI = useCallback(
    async (message: string) => {
      setIsStreaming(true);
      addLine({ type: "streaming", content: "" });

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        });

        if (!res.ok) {
          setLines((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              type: "error",
              content: `Error: ${res.status} — ${res.statusText}`,
            };
            return updated;
          });
          setIsStreaming(false);
          return;
        }

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          setLines((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              type: "error",
              content: "Error: No response stream",
            };
            return updated;
          });
          setIsStreaming(false);
          return;
        }

        let accumulated = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setLines((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              type: "output",
              content: accumulated,
            };
            return updated;
          });
        }
      } catch {
        setLines((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            type: "error",
            content: "Error: Could not connect to AI. Make sure ANTHROPIC_API_KEY is set.",
          };
          return updated;
        });
      }
      setIsStreaming(false);
    },
    [addLine]
  );

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    addLine({ type: "input", content: `$ ${trimmed}` });
    setHistory((prev) => [trimmed, ...prev]);
    setHistoryIndex(-1);
    setInput("");

    const [cmd, ...rest] = trimmed.split(" ");
    const command = cmd.toLowerCase();

    if (command === "clear") {
      setLines([]);
      return;
    }

    if (command === "ai") {
      const msg = rest.join(" ").trim();
      if (!msg) {
        addLine({
          type: "output",
          content: "Usage: ai <message>\nExample: ai tell me about Verdict",
        });
        return;
      }
      handleAI(msg);
      return;
    }

    if (command in LOCAL_COMMANDS) {
      addLine({ type: "output", content: LOCAL_COMMANDS[command]() });
      return;
    }

    addLine({
      type: "error",
      content: `Command not found: ${command}. Type 'help' for available commands.`,
    });
  }, [input, isStreaming, addLine, handleAI]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSubmit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length > 0) {
        const newIndex = Math.min(historyIndex + 1, history.length - 1);
        setHistoryIndex(newIndex);
        setInput(history[newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(history[newIndex]);
      } else {
        setHistoryIndex(-1);
        setInput("");
      }
    }
  };

  return (
    <section id="terminal" ref={sectionRef} className="py-32 px-6">
      <div className="mx-auto max-w-3xl">
        <motion.h2
          className="mb-8 font-serif text-text"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          Terminal
        </motion.h2>

        <motion.div
          className="overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          {/* Title bar */}
          <div className="flex items-center gap-2 border-b border-border bg-bg-subtle px-4 py-3">
            <div className="flex gap-1.5">
              <div className="h-3 w-3 rounded-full bg-[#FF5F57]" />
              <div className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
              <div className="h-3 w-3 rounded-full bg-[#28C840]" />
            </div>
            <span className="ml-2 font-mono text-xs text-text-faint">
              parth@portfolio ~ %
            </span>
          </div>

          {/* Terminal body */}
          <div
            ref={scrollRef}
            className="h-[400px] overflow-y-auto p-4 font-mono text-sm"
            onClick={() => inputRef.current?.focus()}
          >
            {lines.map((line, i) => (
              <div
                key={i}
                className={`whitespace-pre-wrap break-words ${
                  line.type === "input"
                    ? "text-accent"
                    : line.type === "error"
                      ? "text-red-400"
                      : "text-text-muted"
                }`}
              >
                {line.content}
              </div>
            ))}

            {/* Input line */}
            <div className="mt-1 flex items-center gap-2">
              <span className="text-accent">$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent text-text outline-none caret-accent"
                placeholder={isStreaming ? "waiting..." : "type a command..."}
                disabled={isStreaming}
                autoComplete="off"
                spellCheck={false}
              />
              {/* Blinking caret */}
              {!isStreaming && (
                <span className="animate-pulse text-accent">&#x258C;</span>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
