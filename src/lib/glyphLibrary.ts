import { Glyph, normalizeEdge } from './glyphNodes';
import defaultGlyphLibraryJson from './glyph_library.json';

interface GlyphLibraryFileV2 {
  version?: number;
  glyphs: unknown[];
}

function buildDefaultGlyphsFromJson(glyphs: unknown): Glyph[] {
  if (!Array.isArray(glyphs)) return [];
  const result: Glyph[] = [];
  let i = 0;
  for (const raw of glyphs) {
    if (!raw || typeof raw !== 'object') continue;
    const g = raw as Partial<Glyph>;
    if (!g.name || typeof g.name !== 'string' || !Array.isArray(g.edges)) continue;
    const edges = g.edges.filter(
      (e): e is { from: number; to: number } =>
        !!e &&
        typeof e === 'object' &&
        typeof (e as Glyph['edges'][number]).from === 'number' &&
        typeof (e as Glyph['edges'][number]).to === 'number'
    );
    if (edges.length === 0) continue;
    result.push({
      id: `default-${i}`,
      name: g.name,
      edges: edges.map((e) => normalizeEdge(e.from, e.to)),
    });
    i += 1;
  }
  return result;
}

/** Bundled default glyph set from `glyph_library.json` (stable ids `default-0` … for hide/restore logic). */
export const DEFAULT_GLYPHS: Glyph[] = buildDefaultGlyphsFromJson(
  (defaultGlyphLibraryJson as GlyphLibraryFileV2).glyphs
);

// A robust set of known Ingress glyph sequences mapped to lengths.
export const STANDARD_SEQUENCES = [
  // Length 1 sequences are just individual glyphs 
  // Length 2
  ['ALIEN', 'TECHNOLOGY'], ['HUMAN', 'MIND'], ['CREATE', 'PORTAL'], 
  ['DEFEND', 'PORTAL'], ['LINK', 'PORTAL'], ['DISCOVER', 'TRUTH'],
  ['CLEAR', 'ALL'], ['ATTACK', 'RESISTANCE'], ['ATTACK', 'ENLIGHTENED'],
  // Length 3
  ['ALIEN', 'TECHNOLOGY', 'DESTROY'], ['HUMAN', 'CIVILIZATION', 'PATH'],
  ['CREATE', 'LINK', 'PORTAL'], ['DEFEND', 'HUMAN', 'MIND'],
  ['DISCOVER', 'ALIEN', 'TRUTH'], ['OPEN', 'ALL', 'PORTAL'],
  ['CLEAR', 'YOUR', 'MIND'], ['XM', 'CREATE', 'HARMONY'], // Note: 'YOUR' might fallback to randomly generated if not in dictionary
  // Length 4
  ['CREATE', 'MORE', 'XM', 'DATA'], // Some names act as fallbacks 
  ['ALIEN', 'SHAPERS', 'CREATE', 'PORTAL'],
  ['HUMAN', 'MIND', 'DISCOVER', 'TRUTH'],
  ['DEFEND', 'PORTAL', 'DEFEND', 'HUMAN'],
  ['DESTROY', 'PORTAL', 'ATTACK', 'ENLIGHTENED'],
  ['DESTROY', 'PORTAL', 'ATTACK', 'RESISTANCE'],
  ['BEGIN', 'JOURNEY', 'DISCOVER', 'TRUTH'],
  ['OPEN', 'ALL', 'LINK', 'PORTAL'],
  // Length 5
  ['ALL', 'CIVILIZATION', 'CHAOS', 'CREATE', 'HARMONY'],
  ['ALIEN', 'TECHNOLOGY', 'DESTROY', 'HUMAN', 'MIND'],
  ['SHAPERS', 'PORTAL', 'MESSAGE', 'DESTROY', 'CIVILIZATION'],
  ['HUMAN', 'MIND', 'DISCOVER', 'TRUTH', 'NATURE'],
  ['CLEAR', 'MIND', 'OPEN', 'ALL', 'PORTAL'],
  ['BEGIN', 'JOURNEY', 'DISCOVER', 'ALIEN', 'TRUTH'],
  ['DEFEND', 'HUMAN', 'NATURE', 'DEFEND', 'PORTAL'],
  ['XM', 'PATH', 'MESSAGE', 'ALIEN', 'TECHNOLOGY']
];

export function getCustomGlyphs(): Glyph[] {
  try {
    const data = localStorage.getItem("ingress_custom_glyphs");
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return [];
}

export function saveCustomGlyph(glyph: Glyph) {
  const custom = getCustomGlyphs();
  custom.push(glyph);
  localStorage.setItem("ingress_custom_glyphs", JSON.stringify(custom));
}

export function getDeletedDefaultGlyphs(): string[] {
  try {
    const data = localStorage.getItem("ingress_deleted_defaults");
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return [];
}

export function deleteGlyph(id: string) {
  if (id.startsWith('default-')) {
    const deleted = getDeletedDefaultGlyphs();
    if (!deleted.includes(id)) {
      deleted.push(id);
      localStorage.setItem("ingress_deleted_defaults", JSON.stringify(deleted));
    }
  } else {
    const custom = getCustomGlyphs();
    const filtered = custom.filter(g => g.id !== id);
    localStorage.setItem("ingress_custom_glyphs", JSON.stringify(filtered));
  }
}

export function restoreDefaultGlyphs() {
  localStorage.removeItem("ingress_deleted_defaults");
}

export function getAllGlyphs(): Glyph[] {
  const deletedDefaults = new Set(getDeletedDefaultGlyphs());
  const activeDefaults = DEFAULT_GLYPHS.filter(g => !deletedDefaults.has(g.id));
  return [...activeDefaults, ...getCustomGlyphs()];
}

export function exportGlyphLibrary(): string {
  const library = {
    version: 2,
    glyphs: getAllGlyphs(),
    phrases: getCustomPhrases()
  };
  return JSON.stringify(library, null, 2);
}

export function importGlyphLibrary(jsonData: string) {
  try {
    const data = JSON.parse(jsonData);
    
    let importedGlyphs: Glyph[] = [];
    let importedPhrases: GlyphPhrase[] = [];
    let isNewFormat = false;

    if (Array.isArray(data)) {
      importedGlyphs = data;
    } else if (data && typeof data === 'object') {
      isNewFormat = true;
      if (Array.isArray(data.glyphs)) importedGlyphs = data.glyphs;
      if (Array.isArray(data.phrases)) importedPhrases = data.phrases;
    } else {
      throw new Error("Invalid glyph library format");
    }
    
    const newCustom: Glyph[] = [];
    const newDeletedDefaults: string[] = DEFAULT_GLYPHS.map(g => g.id); // Mark all defaults as deleted initially
    
    for (const g of importedGlyphs) {
      if (!g.id || !g.name || !Array.isArray(g.edges)) continue;
      
      if (g.id.startsWith('default-')) {
        const idx = newDeletedDefaults.indexOf(g.id);
        if (idx !== -1) {
          newDeletedDefaults.splice(idx, 1); // This default glyph is in the imported list, so it's not deleted
        }
      } else {
        newCustom.push(g);
      }
    }
    
    localStorage.setItem("ingress_deleted_defaults", JSON.stringify(newDeletedDefaults));
    localStorage.setItem("ingress_custom_glyphs", JSON.stringify(newCustom));

    if (isNewFormat) {
      const newCustomPhrases: GlyphPhrase[] = [];
      for (const p of importedPhrases) {
        if (!p.id || !p.name || !Array.isArray(p.glyphNames)) continue;
        if (!p.id.startsWith('std-seq-')) {
          newCustomPhrases.push(p);
        }
      }
      localStorage.setItem("ingress_custom_phrases", JSON.stringify(newCustomPhrases));
    }
  } catch (e) {
    console.error("Failed to import glyph library:", e);
    throw e;
  }
}

export interface GlyphPhrase {
  id: string;
  name: string;
  glyphNames: string[];
}

export function getCustomPhrases(): GlyphPhrase[] {
  try {
    const data = localStorage.getItem("ingress_custom_phrases");
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return [];
}

export function saveCustomPhrase(phrase: GlyphPhrase) {
  const custom = getCustomPhrases();
  custom.push(phrase);
  localStorage.setItem("ingress_custom_phrases", JSON.stringify(custom));
}

export function deleteCustomPhrase(id: string) {
  const custom = getCustomPhrases();
  const filtered = custom.filter(p => p.id !== id);
  localStorage.setItem("ingress_custom_phrases", JSON.stringify(filtered));
}

export function getAllPhrases(): GlyphPhrase[] {
  const custom = getCustomPhrases();
  const standard: GlyphPhrase[] = STANDARD_SEQUENCES.map((seq, i) => ({
    id: `std-seq-${i}`,
    name: seq.join(' '),
    glyphNames: seq
  }));
  return [...standard, ...custom];
}

export type TestMode = "original" | "chaos";

export function getTestSequence(count: number, mode: TestMode): Glyph[] {
  const all = getAllGlyphs();
  if (all.length === 0) return [];
  
  if (mode === "original") {
    const allPhrases = getAllPhrases();
    const validLengthPhrases = allPhrases.filter(p => p.glyphNames.length === count);
    if (validLengthPhrases.length > 0) {
       const selectedPhrase = validLengthPhrases[Math.floor(Math.random() * validLengthPhrases.length)];
       const sequenceGlyphs: Glyph[] = [];
       for (const name of selectedPhrase.glyphNames) {
         const found = all.find(g => g.name === name);
         if (found) {
           sequenceGlyphs.push(found);
         } else {
           sequenceGlyphs.push(all[Math.floor(Math.random() * all.length)]);
         }
       }
       return sequenceGlyphs;
    }
    // If no phrases match, fallback to chaos
  }

  // Chaos mode or fallback
  const result: Glyph[] = [];
  const taken = new Set<string>();
  
  while (result.length < count && result.length < all.length) {
    const randomIndex = Math.floor(Math.random() * all.length);
    const g = all[randomIndex];
    if (!taken.has(g.id)) {
      taken.add(g.id);
      result.push(g);
    }
  }
  
  while (result.length < count) {
      const randomIndex = Math.floor(Math.random() * all.length);
      result.push(all[randomIndex]);
  }
  
  return result;
}

export function getRandomGlyphs(count: number): Glyph[] {
  return getTestSequence(count, "chaos");
}
