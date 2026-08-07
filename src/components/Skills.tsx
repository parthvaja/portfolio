"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useInView } from "framer-motion";

// Map skill names to logo files — only skills with logos get rendered as floating icons
const skillLogos: { name: string; logo: string }[] = [
  { name: "Python", logo: "/logos/python.svg" },
  { name: "TypeScript", logo: "/logos/typescript.svg" },
  { name: "JavaScript", logo: "/logos/javascript.svg" },
  { name: "Java", logo: "/logos/java.svg" },
  { name: "C#", logo: "/logos/csharp.svg" },
  { name: "React", logo: "/logos/react.svg" },
  { name: "Next.js", logo: "/logos/nextjs.svg" },
  { name: "PostgreSQL", logo: "/logos/postgresql.svg" },
  { name: "Docker", logo: "/logos/docker.svg" },
  { name: "FastAPI", logo: "/logos/fastapi.svg" },
  { name: "Redis", logo: "/logos/redis.svg" },
  { name: "AWS", logo: "/logos/aws.svg" },
  { name: "PyTorch", logo: "/logos/pytorch.svg" },
  { name: ".NET", logo: "/logos/dotnet.svg" },
  { name: "Spring Boot", logo: "/logos/springboot.svg" },
  { name: "SQL", logo: "/logos/sql.svg" },
  { name: "LangChain", logo: "/logos/langchain.svg" },
  { name: "HuggingFace", logo: "/logos/huggingface.svg" },
  { name: "Git", logo: "/logos/git.svg" },
];

// Scatter positions in a roughly circular layout
function getPosition(index: number, total: number) {
  // Two concentric rings
  const ring = index < total / 2 ? 0 : 1;
  const ringCount = ring === 0 ? Math.ceil(total / 2) : Math.floor(total / 2);
  const ringIndex = ring === 0 ? index : index - Math.ceil(total / 2);
  const angle = (ringIndex / ringCount) * Math.PI * 2 - Math.PI / 2;
  const radius = ring === 0 ? 32 : 18;

  const x = 50 + Math.cos(angle) * radius;
  const y = 50 + Math.sin(angle) * radius;
  return {
    x: `${Math.max(8, Math.min(92, x))}%`,
    y: `${Math.max(8, Math.min(92, y))}%`,
  };
}

export function Skills() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="skills" ref={ref} className="relative py-32 px-6 overflow-hidden">
      {/* Centered headline */}
      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <motion.h2
          className="font-serif text-text"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{
            duration: 0.5,
            ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
          }}
        >
          Always shipping, always learning.
        </motion.h2>
      </div>

      {/* Floating logos */}
      <div className="relative mx-auto mt-16 h-[500px] max-w-5xl">
        {skillLogos.map((skill, i) => {
          const pos = getPosition(i, skillLogos.length);
          return (
            <motion.div
              key={skill.name}
              className="group absolute flex flex-col items-center gap-2"
              style={{
                left: pos.x,
                top: pos.y,
                transform: "translate(-50%, -50%)",
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={
                inView
                  ? {
                      opacity: 1,
                      scale: 1,
                      y: [0, -6, 0],
                    }
                  : {}
              }
              transition={{
                opacity: { delay: i * 0.04, duration: 0.5 },
                scale: {
                  delay: i * 0.04,
                  duration: 0.5,
                  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                },
                y: {
                  delay: i * 0.04 + 0.5,
                  duration: 3 + (i % 4) * 0.5,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                },
              }}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface/80 p-2.5 backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:border-accent group-hover:shadow-lg group-hover:shadow-accent/10">
                <Image
                  src={skill.logo}
                  alt={skill.name}
                  width={40}
                  height={40}
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="font-mono text-[10px] text-text-faint opacity-0 transition-opacity group-hover:opacity-100">
                {skill.name}
              </span>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
