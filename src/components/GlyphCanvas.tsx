import React, { useRef, useState, useEffect } from 'react';
import { GLYPH_NODES, GlyphEdge, normalizeEdge, edgesMatch } from '../lib/glyphNodes';

interface GlyphCanvasProps {
  key?: string | number;
  // Mode: "view" (just show the expected edges), "draw" (let user draw edges)
  mode: "view" | "draw";
  // The edges to display (in view mode) or the currently drawn edges
  edges: GlyphEdge[];
  // Called when user finishes drawing a glyph (on pointer/mouse up)
  onDrawComplete?: (drawnEdges: GlyphEdge[]) => void;
  // Size of the canvas container
  width?: number;
  height?: number;
  // Optional animated reveal for view mode
  animateReveal?: boolean;
  revealSpeedMs?: number;
}

/** Convert client coordinates into canvas-internal pixel space (handles CSS sizing vs canvas width/height). */
function clientToCanvasPixel(
  e: Pick<React.PointerEvent, 'clientX' | 'clientY'>,
  rect: DOMRect,
  canvasWidth: number,
  canvasHeight: number
): { px: number; py: number } {
  const px = ((e.clientX - rect.left) / rect.width) * canvasWidth;
  const py = ((e.clientY - rect.top) / rect.height) * canvasHeight;
  return { px, py };
}

function getNodeHitRadius(
  pointerType: string | undefined,
  phase: "start" | "continue"
): number {
  const isTouch = pointerType === "touch";
  const w = typeof window !== "undefined" ? window.innerWidth : 400;
  // Optional: prefers larger targets on coarse pointers (covers some hybrid devices)
  const coarse =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches;

  const baseCssPx = (): number => {
    if (!isTouch && !coarse) {
      return Math.min(48, Math.max(14, w * 0.035)); // precise pointer
    }
    if (phase === "start") {
      return Math.min(56, Math.max(44, w * 0.13)); // first-node tap (finger)
    }
    // Chaining: keep tighter than start to reduce accidental snapping to neighboring nodes.
    return Math.min(26, Math.max(16, w * 0.048));
  };

  return baseCssPx();
}

export default function GlyphCanvas({
  mode,
  edges,
  onDrawComplete,
  width = 300,
  height = 300,
  animateReveal = false,
  revealSpeedMs = 500
}: GlyphCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Interactive drawing state
  const [drawnNodes, setDrawnNodes] = useState<number[]>([]);
  const [activeNode, setActiveNode] = useState<number | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Animation state for view mode
  const [visibleEdgesIndex, setVisibleEdgesIndex] = useState(animateReveal ? 0 : edges.length);

  useEffect(() => {
    if (mode === "view" && animateReveal) {
      setVisibleEdgesIndex(0);
      let step = 0;
      const interval = setInterval(() => {
        step++;
        setVisibleEdgesIndex(step);
        if (step >= edges.length) {
          clearInterval(interval);
        }
      }, revealSpeedMs);
      return () => clearInterval(interval);
    } else if (mode === "view") {
      setVisibleEdgesIndex(edges.length);
    }
  }, [mode, edges, animateReveal, revealSpeedMs]);

  // Compute actual pixel coordinates for a given normalized node
  const getPixelPos = (nx: number, ny: number) => ({
    x: nx * width,
    y: ny * height,
  });

  /** Nearest node within radius (canvas pixels). Prefer closest when several nodes overlap Slop regions. */
  const getNearestNode = (
    px: number,
    py: number,
    pointerType: string | undefined,
    phase: "start" | "continue"
  ): number | null => {
    const diagonalScale =
      Math.sqrt(width * width + height * height) / Math.SQRT2;
    const ref = diagonalScale || 300;
    const radiusCssEquivalent = getNodeHitRadius(pointerType, phase);
    const RADIUS = (radiusCssEquivalent / 300) * ref;

    let bestId: number | null = null;
    let bestDistSq = RADIUS * RADIUS;
    for (const node of GLYPH_NODES) {
      const pos = getPixelPos(node.x, node.y);
      const dx = pos.x - px;
      const dy = pos.y - py;
      const distSq = dx * dx + dy * dy;
      if (distSq <= bestDistSq) {
        bestDistSq = distSq;
        bestId = node.id;
      }
    }
    return bestId;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (mode !== "draw") return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const { px, py } = clientToCanvasPixel(e, rect, width, height);

    const nodeId = getNearestNode(px, py, e.pointerType, "start");
    if (nodeId !== null) {
      setIsDrawing(true);
      setActiveNode(nodeId);
      setDrawnNodes([nodeId]);
      setPointerPos({ x: px, y: py });
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDrawing || mode !== "draw") return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const { px, py } = clientToCanvasPixel(e, rect, width, height);

    setPointerPos({ x: px, y: py });

    const nodeId = getNearestNode(px, py, e.pointerType, "continue");
    if (nodeId !== null && nodeId !== activeNode) {
      const activeData = GLYPH_NODES.find(n => n.id === activeNode)!;
      const targetData = GLYPH_NODES.find(n => n.id === nodeId)!;
      
      // Find all intermediate nodes along the drawn line
      const intermediates: {id: number, t: number}[] = [];
      const dx = targetData.x - activeData.x;
      const dy = targetData.y - activeData.y;
      const lenSq = dx * dx + dy * dy;
      const len = Math.sqrt(lenSq);

      for (const node of GLYPH_NODES) {
        if (node.id === activeNode || node.id === nodeId) continue;
        const ndx = node.x - activeData.x;
        const ndy = node.y - activeData.y;
        
        // cross product for colinearity checks. 
        // Math.abs(cross) / len is the perpendicular distance from the node to the line
        const cross = dx * ndy - dy * ndx;
        if (Math.abs(cross) / len < 0.035) { // Reduced hit tolerance to prevent intermediate mis-snapping
          const dot = ndx * dx + ndy * dy;
          if (dot > 0 && dot < lenSq) {
            intermediates.push({ id: node.id, t: dot / lenSq });
          }
        }
      }
      
      // Sort intermediates by fraction of distance
      intermediates.sort((a, b) => a.t - b.t);
      const nodesToAdd = [...intermediates.map(i => i.id), nodeId];

      setDrawnNodes(prev => {
        const next = [...prev];
        for (const addId of nodesToAdd) {
          // Ingress allows revisiting nodes, but don't add the exact same consecutive node
          if (next[next.length - 1] !== addId) {
            next.push(addId);
          }
        }
        return next;
      });
      setActiveNode(nodeId);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDrawing || mode !== "draw") return;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    setIsDrawing(false);
    setPointerPos(null);
    
    if (onDrawComplete && drawnNodes.length > 0) {
      // Compute drawn edges
      const dEdges: GlyphEdge[] = [];
      for (let i = 0; i < drawnNodes.length - 1; i++) {
        dEdges.push(normalizeEdge(drawnNodes[i], drawnNodes[i+1]));
      }
      onDrawComplete(dEdges);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // Render configuration
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const scale = width / 300;
    
    // 1. Draw static grid (background map)
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.strokeStyle = "#00f2ff11"; // very faint cyan
    
    const baseEdges = [
      // Outer hexagon
      [0,1], [1,2], [2,3], [3,4], [4,5], [5,0],
      // Inner hex / Star of david lines
      [5,8], [8,1], // Horizontal top
      [4,10], [10,2], // Horizontal bottom
      [0,7], [7,5], [5,9], [9,3], [3,10], [10,2], [2,8], [8,0],
      [0, 6], [6, 3], // Center vertical
      [7, 6], [6, 10], [8, 6], [6, 9], // Center diagonals
      [5, 7], [7, 8], [8, 1], // Top horizontal full
      [4, 9], [9, 10], [10, 2] // Bottom horizontal full
    ];

    for (const [from, to] of baseEdges) {
      const n1 = GLYPH_NODES.find(n => n.id === from);
      const n2 = GLYPH_NODES.find(n => n.id === to);
      if (n1 && n2) {
        const p1 = getPixelPos(n1.x, n1.y);
        const p2 = getPixelPos(n2.x, n2.y);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }
    
    // 2. Draw Edges
    const renderEdges = mode === "view" 
      ? edges.slice(0, visibleEdgesIndex)
      : (function() {
          const arr: GlyphEdge[] = [];
          for (let i = 0; i < drawnNodes.length - 1; i++) {
            arr.push(normalizeEdge(drawnNodes[i], drawnNodes[i+1]));
          }
          return arr;
        })();

    ctx.lineWidth = Math.max(2, (mode === "view" ? 6 : 4) * scale);
    ctx.strokeStyle = mode === "view" ? "#00f2ff" : "#00f2ff"; // cyan for view, cyan for draw
    ctx.shadowBlur = 10;
    ctx.shadowColor = ctx.strokeStyle;

    for (const edge of renderEdges) {
      const n1 = GLYPH_NODES.find(n => n.id === edge.from);
      const n2 = GLYPH_NODES.find(n => n.id === edge.to);
      if (n1 && n2) {
        const p1 = getPixelPos(n1.x, n1.y);
        const p2 = getPixelPos(n2.x, n2.y);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }

    // 3. Draw active drawing path
    if (mode === "draw" && isDrawing && activeNode !== null && pointerPos) {
      const startNode = GLYPH_NODES.find(n => n.id === activeNode);
      if (startNode) {
        const p1 = getPixelPos(startNode.x, startNode.y);
        ctx.strokeStyle = "#bb00ff"; // Purple
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(pointerPos.x, pointerPos.y);
        ctx.stroke();
      }
    }

    // 4. Draw Nodes
    ctx.shadowBlur = 0;
    for (const node of GLYPH_NODES) {
      const p = getPixelPos(node.x, node.y);
      const isActive = mode === "draw" && activeNode === node.id;
      const isVisited = mode === "draw" && drawnNodes.includes(node.id);
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.5, 8 * scale), 0, Math.PI * 2);
      ctx.fillStyle = isActive ? "#ffffff" : isVisited ? "#bb00ff" : "#00b8e6";
      ctx.fill();
    }
  }, [width, height, edges, mode, visibleEdgesIndex, drawnNodes, activeNode, pointerPos, isDrawing]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ touchAction: "none" }}
      className="bg-transparent"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
    />
  );
}
