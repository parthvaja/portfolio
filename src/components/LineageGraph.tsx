"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  forceX,
  forceY,
  type SimulationNodeDatum,
  type SimulationLinkDatum,
} from "d3-force";
import { lineageGraph, type GraphNode } from "@/content/site";

/* ── Types ── */

interface SimNode extends SimulationNodeDatum {
  id: string;
  label: string;
  kind: GraphNode["kind"];
}

interface SimLink extends SimulationLinkDatum<SimNode> {
  source: SimNode | string;
  target: SimNode | string;
}

/* ── Style helpers ── */

const kindRadius: Record<GraphNode["kind"], number> = {
  table: 7,
  proc: 10,
  view: 6,
  sink: 9,
};

function getNodeColor(
  kind: GraphNode["kind"],
  isHovered: boolean,
  accent: string,
  active: string,
  textMuted: string
): string {
  if (isHovered) return active;
  if (kind === "proc") return accent;
  if (kind === "sink") return accent;
  return textMuted;
}

/* ── Component ── */

interface LineageGraphProps {
  activeNodes?: Set<string>;
  className?: string;
}

export function LineageGraph({ activeNodes, className = "" }: LineageGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<ReturnType<typeof forceSimulation<SimNode>> | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const linksRef = useRef<SimLink[]>([]);
  const mouseRef = useRef<{ x: number; y: number } | null>(null);
  const hoveredNodeRef = useRef<string | null>(null);
  const animFrameRef = useRef<number>(0);
  const [size, setSize] = useState({ w: 800, h: 600 });

  const getColors = useCallback(() => {
    const root = document.documentElement;
    const cs = getComputedStyle(root);
    return {
      accent: cs.getPropertyValue("--accent").trim() || "#E8734A",
      edge: cs.getPropertyValue("--graph-edge").trim() || "rgba(154,150,143,0.25)",
      active: cs.getPropertyValue("--graph-active").trim() || "#F2F0ED",
      textMuted: cs.getPropertyValue("--text-muted").trim() || "#9A968F",
      textFaint: cs.getPropertyValue("--text-faint").trim() || "#605C55",
    };
  }, []);

  // Resize observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setSize({ w: width, h: height });
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Init simulation
  useEffect(() => {
    const nodes: SimNode[] = lineageGraph.nodes.map((n) => ({
      id: n.id,
      label: n.label,
      kind: n.kind,
    }));

    const links: SimLink[] = lineageGraph.edges.map((e) => ({
      source: e.from,
      target: e.to,
    }));

    nodesRef.current = nodes;
    linksRef.current = links;

    const padding = 40;
    const sim = forceSimulation<SimNode>(nodes)
      .force(
        "link",
        forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance(60)
          .strength(0.6)
      )
      .force("charge", forceManyBody<SimNode>().strength(-180).distanceMax(250))
      .force("center", forceCenter(size.w / 2, size.h / 2))
      .force("collide", forceCollide<SimNode>(22))
      .force("x", forceX<SimNode>(size.w / 2).strength(0.08))
      .force("y", forceY<SimNode>(size.h / 2).strength(0.08))
      .alphaDecay(0.02)
      .velocityDecay(0.35)
      .on("tick", () => {
        // Clamp nodes inside the viewport
        for (const node of nodes) {
          if (node.x != null) node.x = Math.max(padding, Math.min(size.w - padding, node.x));
          if (node.y != null) node.y = Math.max(padding, Math.min(size.h - padding, node.y));
        }
      });

    simRef.current = sim;

    return () => {
      sim.stop();
    };
  }, [size.w, size.h]);

  // Mouse tracking
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => {
      mouseRef.current = null;
      hoveredNodeRef.current = null;
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);
    return () => {
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    ctx.scale(dpr, dpr);

    let time = 0;

    const draw = () => {
      if (!visibleRef.current) {
        animFrameRef.current = requestAnimationFrame(draw);
        return;
      }
      time += 0.016;
      const colors = getColors();
      const nodes = nodesRef.current;
      const links = linksRef.current;
      const mouse = mouseRef.current;

      ctx.clearRect(0, 0, size.w, size.h);

      // Cursor repulsion
      if (mouse) {
        let closestDist = Infinity;
        let closestId: string | null = null;

        for (const node of nodes) {
          if (node.x == null || node.y == null) continue;
          const dx = node.x - mouse.x;
          const dy = node.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 40 && dist < closestDist) {
            closestDist = dist;
            closestId = node.id;
          }

          if (dist < 150) {
            const force = ((150 - dist) / 150) * 0.6;
            node.vx = (node.vx || 0) + (dx / dist) * force;
            node.vy = (node.vy || 0) + (dy / dist) * force;
          }
        }
        hoveredNodeRef.current = closestDist < 40 ? closestId : null;
      }

      if (mouse && simRef.current && simRef.current.alpha() < 0.08) {
        simRef.current.alpha(0.15).restart();
      }

      const hovered = hoveredNodeRef.current;

      const connectedToHovered = new Set<string>();
      if (hovered) {
        connectedToHovered.add(hovered);
        for (const link of links) {
          const s = typeof link.source === "object" ? link.source.id : link.source;
          const t = typeof link.target === "object" ? link.target.id : link.target;
          if (s === hovered) connectedToHovered.add(t);
          if (t === hovered) connectedToHovered.add(s);
        }
      }

      // ── Draw edges with flowing particles ──
      for (const link of links) {
        const source = link.source as SimNode;
        const target = link.target as SimNode;
        if (source.x == null || source.y == null || target.x == null || target.y == null) continue;

        const isActive = activeNodes
          ? activeNodes.has(source.id) && activeNodes.has(target.id)
          : true;
        const isConnected =
          hovered &&
          connectedToHovered.has(source.id) &&
          connectedToHovered.has(target.id);

        // Draw edge line
        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);

        if (isConnected) {
          ctx.shadowColor = colors.accent;
          ctx.shadowBlur = 12;
          ctx.strokeStyle = colors.accent;
          ctx.lineWidth = 2.5;
        } else {
          ctx.shadowBlur = 0;
          ctx.strokeStyle = isActive ? colors.edge : "rgba(154,150,143,0.06)";
          ctx.lineWidth = 1;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Flowing particle on active edges
        if (isActive) {
          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const len = Math.sqrt(dx * dx + dy * dy);
          if (len > 10) {
            // Particle position cycles along the edge
            const speed = 0.4;
            const t1 = ((time * speed + len * 0.01) % 1);
            const px = source.x + dx * t1;
            const py = source.y + dy * t1;

            ctx.beginPath();
            ctx.arc(px, py, isConnected ? 3 : 1.5, 0, Math.PI * 2);
            ctx.fillStyle = isConnected ? colors.accent : colors.textMuted;
            ctx.globalAlpha = isConnected ? 0.9 : 0.4;
            ctx.fill();
            ctx.globalAlpha = 1;

            // Draw small directional arrow at midpoint
            if (isActive && !isConnected) {
              const mid = 0.5;
              const ax = source.x + dx * mid;
              const ay = source.y + dy * mid;
              const angle = Math.atan2(dy, dx);
              const arrowSize = 4;
              ctx.beginPath();
              ctx.moveTo(ax + Math.cos(angle) * arrowSize, ay + Math.sin(angle) * arrowSize);
              ctx.lineTo(ax + Math.cos(angle + 2.5) * arrowSize, ay + Math.sin(angle + 2.5) * arrowSize);
              ctx.lineTo(ax + Math.cos(angle - 2.5) * arrowSize, ay + Math.sin(angle - 2.5) * arrowSize);
              ctx.closePath();
              ctx.fillStyle = colors.edge;
              ctx.globalAlpha = 0.5;
              ctx.fill();
              ctx.globalAlpha = 1;
            }
          }
        }
      }

      // ── Draw nodes with pulse ──
      for (const node of nodes) {
        if (node.x == null || node.y == null) continue;

        const isActive = activeNodes ? activeNodes.has(node.id) : true;
        const isHovered = node.id === hovered;
        const isNeighbor = hovered ? connectedToHovered.has(node.id) : false;

        // Subtle breathing pulse
        const pulse = 1 + Math.sin(time * 2 + node.x * 0.01) * 0.08;
        const baseR = kindRadius[node.kind];
        const r = baseR * (isHovered ? 1.6 : isNeighbor ? 1.2 : pulse);
        const alpha = isActive ? 1 : 0.15;

        ctx.globalAlpha = alpha;

        // Outer glow ring for proc/sink nodes (always, subtle)
        if ((node.kind === "proc" || node.kind === "sink") && isActive && !isHovered) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 4, 0, Math.PI * 2);
          ctx.strokeStyle = colors.accent;
          ctx.lineWidth = 1;
          ctx.globalAlpha = alpha * 0.15 * (0.5 + Math.sin(time * 1.5 + node.y * 0.02) * 0.5);
          ctx.stroke();
          ctx.globalAlpha = alpha;
        }

        // Hovered/neighbor glow
        if (isHovered || isNeighbor) {
          ctx.shadowColor = colors.accent;
          ctx.shadowBlur = isHovered ? 20 : 10;
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);

        const color = getNodeColor(node.kind, isHovered, colors.accent, colors.active, colors.textMuted);

        if (node.kind === "proc" || node.kind === "sink") {
          ctx.fillStyle = color;
          ctx.fill();
        } else {
          ctx.fillStyle = isHovered || isNeighbor ? color : "transparent";
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        // Labels
        if (isActive) {
          ctx.font = `${isHovered ? "bold " : ""}11px monospace`;
          ctx.fillStyle = isHovered ? colors.active : isNeighbor ? colors.accent : colors.textFaint;
          ctx.textAlign = "center";
          ctx.globalAlpha = isHovered || isNeighbor ? 1 : 0.8;
          ctx.fillText(node.label, node.x, node.y - r - 6);
          ctx.globalAlpha = 1;
        }
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [size, getColors, activeNodes]);

  // Intersection observer — pause/resume both simulation AND render loop
  const visibleRef = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          // Restart simulation with some energy so it's not frozen
          if (simRef.current) {
            simRef.current.alpha(0.3).restart();
          }
        } else {
          simRef.current?.stop();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={`h-full w-full ${className}`}>
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        style={{ width: size.w, height: size.h }}
      />
    </div>
  );
}
