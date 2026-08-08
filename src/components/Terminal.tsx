"use client";

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from "react";
import { profile, social, availability, roles, projects, skills, education } from "@/content/site";

/* ── Types ── */

interface TerminalLine {
  type: "input" | "output" | "error" | "streaming";
  content: string;
}

/* ── Local command handlers ── */

const BANNER = `Portfolio OS v1.0.0 [Parth Vaja Edition]
Loading modules... done.
Initializing file system... done.
AI assistant ready.

Type "help" to see available commands.
Type "ai <message>" to chat with an AI that knows about Parth.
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

interface TerminalProps {
  embedded?: boolean;
}

export function Terminal({ embedded = false }: TerminalProps) {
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

  // Auto-focus when embedded terminal is shown
  useEffect(() => {
    if (embedded) {
      inputRef.current?.focus();
    }
  }, [embedded]);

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

    addLine({ type: "input", content: `parth@portfolio:~$ ${trimmed}` });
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
          content: 'Usage: ai <message>\nExample: ai tell me about Verdict',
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

  const terminalContent = (
    <div className="overflow-hidden rounded-2xl border border-border shadow-2xl">
      {/* Title bar — macOS style */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#1E1B2E] px-4 py-3">
        <div className="flex gap-2">
          <div className="h-3 w-3 rounded-full bg-[#FF5F57]" />
          <div className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
          <div className="h-3 w-3 rounded-full bg-[#28C840]" />
        </div>
        <span className="font-mono text-xs text-white/40">
          parth@portfolio:~
        </span>
      </div>

      {/* Terminal body */}
      <div
        ref={scrollRef}
        className="h-[500px] overflow-y-auto bg-[#1E1B2E] p-5 font-mono text-sm"
        onClick={() => inputRef.current?.focus()}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            className={`whitespace-pre-wrap break-words leading-relaxed ${
              line.type === "input"
                ? "text-green-400"
                : line.type === "error"
                  ? "text-red-400"
                  : "text-gray-300"
            }`}
          >
            {line.content}
          </div>
        ))}

        {/* Input line */}
        <div className="mt-1 flex items-center gap-2">
          <span className="text-green-400">parth@portfolio:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-white outline-none caret-green-400"
            placeholder={isStreaming ? "waiting..." : ""}
            disabled={isStreaming}
            autoComplete="off"
            spellCheck={false}
          />
          {/* Blinking cursor */}
          {!isStreaming && (
            <span className="animate-pulse text-green-400">&#x2588;</span>
          )}
        </div>
      </div>
    </div>
  );

  // If embedded (inside Projects tab), render just the terminal
  if (embedded) {
    return <div className="mx-auto max-w-4xl">{terminalContent}</div>;
  }

  // Standalone section (fallback, not used in current layout)
  return (
    <section id="terminal" className="py-32 px-6">
      <div className="mx-auto max-w-4xl">
        {terminalContent}
      </div>
    </section>
  );
}
