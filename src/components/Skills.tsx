"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { useInView } from "framer-motion";

const skillLogos = [
  "/logos/python.svg",
  "/logos/typescript.svg",
  "/logos/javascript.svg",
  "/logos/java.svg",
  "/logos/csharp.svg",
  "/logos/react.svg",
  "/logos/nextjs.svg",
  "/logos/postgresql.svg",
  "/logos/docker.svg",
  "/logos/fastapi.svg",
  "/logos/redis.svg",
  "/logos/aws.svg",
  "/logos/pytorch.svg",
  "/logos/dotnet.svg",
  "/logos/springboot.svg",
  "/logos/sql.svg",
  "/logos/langchain.svg",
  "/logos/huggingface.svg",
  "/logos/git.svg",
];

// Rest positions relative to center (pixels)
const restPositions = [
  { x: -420, y: -180 }, { x: 400, y: -200 }, { x: 150, y: -280 },
  { x: -200, y: 50 },   { x: -500, y: 0 },   { x: -100, y: 200 },
  { x: 0, y: -50 },     { x: -350, y: 180 },  { x: 450, y: 100 },
  { x: 250, y: 150 },   { x: -150, y: 300 },  { x: 500, y: -100 },
  { x: 200, y: 280 },   { x: -450, y: -250 }, { x: 350, y: -50 },
  { x: 480, y: 250 },   { x: -250, y: -150 }, { x: -380, y: 300 },
  { x: 380, y: 300 },
];

// Physics constants (matching reference)
const SPRING_K = 0.08;
const DAMPING = 0.82;
const TRAIL_LERP = 0.14;
const TRAIL_SPACING = 7;
const MOUSE_HISTORY_SIZE = 160;
const ICON_SIZE = 80;

interface IconState {
  x: number; y: number;
  vx: number; vy: number;
  restX: number; restY: number;
  scale: number;
  image: HTMLImageElement | null;
}

export function Skills() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-100px" });

  const iconsRef = useRef<IconState[]>([]);
  const mouseRef = useRef({ x: 0, y: 0, active: false });
  const returningRef = useRef(false);
  const mouseHistoryRef = useRef<{ x: number; y: number }[]>([]);
  const chainOrderRef = useRef<number[]>([]);
  const phaseRef = useRef<"waiting" | "entering" | "idle">("waiting");
  const entranceStartRef = useRef(0);
  const rafRef = useRef(0);
  const canvasSizeRef = useRef({ w: 0, h: 0, cssW: 0, cssH: 0 });

  const [vpWidth, setVpWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1400);

  // Responsive positions
  const getPositions = useCallback(() => {
    const scale = Math.max(0.5, Math.min(1, vpWidth / 1400));
    return restPositions.map(p => ({ x: p.x * scale, y: p.y * scale }));
  }, [vpWidth]);

  // Preload images
  useEffect(() => {
    const positions = getPositions();
    const icons: IconState[] = positions.map(p => ({
      x: 0, y: 0, vx: 0, vy: 0,
      restX: p.x, restY: p.y,
      scale: 0, image: null,
    }));

    skillLogos.forEach((url, i) => {
      const img = new Image();
      img.onload = () => { if (icons[i]) icons[i].image = img; };
      img.src = url;
    });

    iconsRef.current = icons;
  }, [getPositions]);

  // Update positions on resize
  useEffect(() => {
    const onResize = () => setVpWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const positions = getPositions();
    const icons = iconsRef.current;
    for (let i = 0; i < icons.length && i < positions.length; i++) {
      icons[i].restX = positions[i].x;
      icons[i].restY = positions[i].y;
    }
  }, [vpWidth, getPositions]);

  // Trigger entrance
  useEffect(() => {
    if (inView && phaseRef.current === "waiting") {
      phaseRef.current = "entering";
      entranceStartRef.current = performance.now();
    }
  }, [inView]);

  // Canvas resize
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvasSizeRef.current = { w: width * dpr, h: height * dpr, cssW: width, cssH: height };
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const easeOutBack = (t: number) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const loop = (timestamp: number) => {
      const { w, h, cssW, cssH } = canvasSizeRef.current;
      if (w === 0 || h === 0) { rafRef.current = requestAnimationFrame(loop); return; }

      const dpr = window.devicePixelRatio || 1;
      const icons = iconsRef.current;
      const mouse = mouseRef.current;
      const phase = phaseRef.current;
      const mouseHistory = mouseHistoryRef.current;
      const chainOrder = chainOrderRef.current;

      // Entrance animation
      if (phase === "entering") {
        const elapsed = timestamp - entranceStartRef.current;
        let allDone = true;
        const STAGGER = 75;
        const DURATION = 500;

        for (let i = 0; i < icons.length; i++) {
          const iconElapsed = elapsed - i * STAGGER;
          if (iconElapsed < 0) { allDone = false; continue; }
          const t = Math.min(iconElapsed / DURATION, 1);
          if (t < 1) allDone = false;

          const eased = easeOutBack(t);
          icons[i].x = icons[i].restX * eased;
          icons[i].y = icons[i].restY * eased;
          icons[i].scale = t < 0.5 ? lerp(0, 1.5, t * 2) : lerp(1.5, 1, (t - 0.5) * 2);
        }

        if (allDone) {
          phaseRef.current = "idle";
          for (const icon of icons) {
            icon.x = icon.restX;
            icon.y = icon.restY;
            icon.scale = 1;
            icon.vx = 0;
            icon.vy = 0;
          }
        }
      }

      // Idle phase physics
      if (phase === "idle") {
        if (mouse.active && !returningRef.current) {
          // TRAILING MODE — icons follow cursor like a train
          mouseHistory.push({ x: mouse.x, y: mouse.y });
          if (mouseHistory.length > MOUSE_HISTORY_SIZE) mouseHistory.shift();

          // Sort by distance on first attraction
          if (chainOrder.length === 0 && mouseHistory.length > 0) {
            const sorted = icons
              .map((icon, i) => ({ i, dist: Math.hypot(icon.x - mouse.x, icon.y - mouse.y) }))
              .sort((a, b) => a.dist - b.dist)
              .map(e => e.i);
            chainOrderRef.current.push(...sorted);
          }

          // Each icon follows a different point in mouse history
          for (let rank = 0; rank < chainOrder.length; rank++) {
            const icon = icons[chainOrder[rank]];
            const histIdx = mouseHistory.length - 1 - rank * TRAIL_SPACING;
            if (histIdx >= 0) {
              const target = mouseHistory[histIdx];
              icon.x = lerp(icon.x, target.x, TRAIL_LERP);
              icon.y = lerp(icon.y, target.y, TRAIL_LERP);
              icon.vx = 0;
              icon.vy = 0;
            }
          }
        } else if (returningRef.current) {
          // SPRING BACK to rest positions
          let allSettled = true;
          for (const icon of icons) {
            const dx = icon.restX - icon.x;
            const dy = icon.restY - icon.y;
            icon.vx += dx * SPRING_K;
            icon.vy += dy * SPRING_K;
            icon.vx *= DAMPING;
            icon.vy *= DAMPING;
            icon.x += icon.vx;
            icon.y += icon.vy;
            if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) allSettled = false;
          }
          if (allSettled) returningRef.current = false;
        }
      }

      // Draw
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.translate(cssW / 2, cssH / 2);

      for (const icon of icons) {
        if (icon.scale <= 0 || !icon.image) continue;
        ctx.save();
        ctx.translate(icon.x, icon.y);
        ctx.scale(icon.scale, icon.scale);

        // Draw dark rounded container
        const pad = 12;
        const totalSize = ICON_SIZE + pad * 2;
        const radius = 20;
        ctx.beginPath();
        ctx.roundRect(-totalSize / 2, -totalSize / 2, totalSize, totalSize, radius);
        ctx.fillStyle = "#1a1a1d";
        ctx.shadowColor = "rgba(0,0,0,0.3)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Draw icon image
        ctx.drawImage(icon.image, -ICON_SIZE / 2, -ICON_SIZE / 2, ICON_SIZE, ICON_SIZE);
        ctx.restore();
      }

      ctx.restore();
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Mouse handlers
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      mouseRef.current.x = e.clientX - rect.left - rect.width / 2;
      mouseRef.current.y = e.clientY - rect.top - rect.height / 2;
      mouseRef.current.active = true;
      returningRef.current = false;
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.active = false;
    returningRef.current = true;
    chainOrderRef.current = [];
    mouseHistoryRef.current = [];
  }, []);

  const handleClick = useCallback(() => {
    mouseRef.current.active = false;
    returningRef.current = true;
    chainOrderRef.current = [];
    mouseHistoryRef.current = [];
  }, []);

  return (
    <section id="skills" ref={sectionRef} className="relative overflow-hidden" style={{ minHeight: "100vh" }}>
      {/* Centered headline */}
      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
        <h2
          className="font-serif text-text text-center px-4 font-medium"
          style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)" }}
        >
          Always shipping,
          <br />
          always learning.
        </h2>
      </div>

      {/* Canvas for all icons — full section */}
      <div
        ref={containerRef}
        className="relative w-full cursor-pointer"
        style={{ minHeight: "100vh" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        <canvas ref={canvasRef} className="absolute inset-0" />
      </div>
    </section>
  );
}
