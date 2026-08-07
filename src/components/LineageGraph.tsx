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

    const sim = forceSimulation<SimNode>(nodes)
      .force(
        "link",
        forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance(90)
          .strength(0.8)
      )
      .force("charge", forceManyBody<SimNode>().strength(-300).distanceMax(400))
      .force("center", forceCenter(size.w / 2, size.h / 2))
      .force("collide", forceCollide<SimNode>(25))
      .force("x", forceX<SimNode>(size.w / 2).strength(0.03))
      .force("y", forceY<SimNode>(size.h / 2).strength(0.03))
      .alphaDecay(0.015)
      .velocityDecay(0.3)
      .on("tick", () => {});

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

    const draw = () => {
      const colors = getColors();
      const nodes = nodesRef.current;
      const links = linksRef.current;
      const mouse = mouseRef.current;

      ctx.clearRect(0, 0, size.w, size.h);

      // Cursor repulsion — stronger, wider radius for "alive" feel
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

          // Wide repulsion zone
          if (dist < 150) {
            const force = ((150 - dist) / 150) * 0.6;
            node.vx = (node.vx || 0) + (dx / dist) * force;
            node.vy = (node.vy || 0) + (dy / dist) * force;
          }
        }
        hoveredNodeRef.current = closestDist < 40 ? closestId : null;
      }

      // Reheat on interaction
      if (mouse && simRef.current && simRef.current.alpha() < 0.08) {
        simRef.current.alpha(0.15).restart();
      }

      const hovered = hoveredNodeRef.current;

      // Connected nodes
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

      // ── Draw edges ──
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

        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);

        if (isConnected) {
          // Glow effect for connected edges
          ctx.shadowColor = colors.accent;
          ctx.shadowBlur = 8;
          ctx.strokeStyle = colors.accent;
          ctx.lineWidth = 2.5;
        } else {
          ctx.shadowBlur = 0;
          ctx.strokeStyle = isActive ? colors.edge : "rgba(154,150,143,0.06)";
          ctx.lineWidth = 1;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // ── Draw nodes ──
      for (const node of nodes) {
        if (node.x == null || node.y == null) continue;

        const isActive = activeNodes ? activeNodes.has(node.id) : true;
        const isHovered = node.id === hovered;
        const isNeighbor = hovered ? connectedToHovered.has(node.id) : false;
        const r = kindRadius[node.kind] * (isHovered ? 1.6 : isNeighbor ? 1.2 : 1);
        const alpha = isActive ? 1 : 0.15;

        ctx.globalAlpha = alpha;

        // Glow for hovered/neighbor nodes
        if (isHovered || isNeighbor) {
          ctx.shadowColor = colors.accent;
          ctx.shadowBlur = isHovered ? 15 : 8;
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);

        const color = getNodeColor(
          node.kind,
          isHovered,
          colors.accent,
          colors.active,
          colors.textMuted
        );

        if (node.kind === "proc" || node.kind === "sink") {
          ctx.fillStyle = color;
          ctx.fill();
        } else {
          // Tables and views: filled with lower opacity + stroke
          ctx.fillStyle = isHovered || isNeighbor ? color : "transparent";
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        // Labels — show always for procs/sinks, on hover for others
        const showLabel =
          isHovered ||
          isNeighbor ||
          node.kind === "proc" ||
          node.kind === "sink";

        if (showLabel && isActive) {
          ctx.font = `${isHovered ? "bold " : ""}11px monospace`;
          ctx.fillStyle = isHovered
            ? colors.active
            : isNeighbor
              ? colors.accent
              : colors.textFaint;
          ctx.textAlign = "center";
          ctx.globalAlpha = isHovered || isNeighbor ? 1 : 0.6;
          ctx.fillText(node.label, node.x, node.y - r - 8);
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

  // Intersection observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          simRef.current?.restart();
        } else {
          simRef.current?.stop();
          cancelAnimationFrame(animFrameRef.current);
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
        className="h-full w-full cursor-crosshair"
        style={{ width: size.w, height: size.h }}
      />
    </div>
  );
}
