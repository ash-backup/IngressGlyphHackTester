// Isometric 11-node structure for Glyphs
// Coordinates scaled from 0.0 to 1.0
export interface GlyphNode {
  id: number;
  x: number;
  y: number;
}

// Geometrically accurate isometric 11-node Ingress grid layout.
// Coordinates scaled from 0.0 to 1.0
// R = 0.45
// Outer X off: R * sqrt(3)/2 ≈ 0.3897
// Inner X off: R * sqrt(3)/6 ≈ 0.1299
// Y off (mid): R * 0.5 = 0.225
export const GLYPH_NODES: GlyphNode[] = [
  { id: 0, x: 0.5, y: 0.05 },
  { id: 1, x: 0.8897, y: 0.275 },
  { id: 2, x: 0.8897, y: 0.725 },
  { id: 3, x: 0.5, y: 0.95 },
  { id: 4, x: 0.1103, y: 0.725 },
  { id: 5, x: 0.1103, y: 0.275 },
  { id: 6, x: 0.5, y: 0.5 },
  { id: 7, x: 0.3051, y: 0.3875 },
  { id: 8, x: 0.6949, y: 0.3875 },
  { id: 9, x: 0.3051, y: 0.6125 },
  { id: 10, x: 0.6949, y: 0.6125 },
];

export interface GlyphEdge {
  from: number;
  to: number;
}

export interface Glyph {
  id: string; // custom id
  name: string;
  edges: GlyphEdge[];
}

// Normalize edge so 'from' is always smaller than 'to'
export function normalizeEdge(from: number, to: number): GlyphEdge {
  return from < to ? { from, to } : { from: to, to: from };
}

// Determine if two edge sets are identical
export function edgesMatch(edgesA: GlyphEdge[], edgesB: GlyphEdge[]): boolean {
  if (edgesA.length !== edgesB.length) return false;
  
  const setA = new Set(edgesA.map(e => `${e.from}-${e.to}`));
  const setB = new Set(edgesB.map(e => `${e.from}-${e.to}`));
  
  if (setA.size !== setB.size) return false;
  for (const item of setA) {
    if (!setB.has(item)) return false;
  }
  return true;
}

export function nodesToEdges(nodes: number[]): GlyphEdge[] {
  const edges: GlyphEdge[] = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    edges.push(normalizeEdge(nodes[i], nodes[i+1]));
  }
  return edges;
}
