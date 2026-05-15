import { Glyph, normalizeEdge, nodesToEdges, GlyphEdge } from './glyphNodes';

// Define the comprehensive standard Ingress glyphs using our 11-node mapping.
// NODE MAPPING:
// 0:Top, 1:TR, 2:BR, 3:Bot, 4:BL, 5:TL
// 6:Center, 7:InnerTL, 8:InnerTR, 9:InnerBL, 10:InnerBR
export const DEFAULT_GLYPHS_DATA = [
  { name: 'ALL', path: [0, 1, 2, 3, 4, 5, 0] },
  { name: 'CREATE', path: [4, 6, 2, 3, 4] },
  { name: 'DESTROY', path: [5, 6, 1, 0, 5] },
  { name: 'HUMAN', path: [0, 7, 9, 3] },
  { name: 'ALIEN', path: [0, 8, 10, 3] },
  { name: 'SHAPERS', path: [0, 8, 10, 3] }, // alias of ALIEN
  { name: 'CIVILIZATION', path: [0, 8, 10, 3, 9, 7, 0] },
  { name: 'OPEN', path: [5, 0, 1] },
  { name: 'CLOSE', path: [4, 3, 2] },
  { name: 'DEFEND', path: [5, 6, 1] },
  { name: 'ATTACK', path: [0, 6, 2] },
  { name: 'PORTAL', path: [7, 8, 10, 9, 7] },
  { name: 'MESSAGE', path: [5, 1, 8, 6, 7, 5] },
  { name: 'PATH', path: [4, 9, 10, 2] },
  { name: 'JOURNEY', path: [4, 9, 10, 2] }, // alias
  { name: 'TRUTH', path: [4, 9, 6, 10, 2, 3, 4] },
  { name: 'TECHNOLOGY', path: [1, 8, 6, 10, 2, 1] },
  { name: 'NATURE', path: [5, 7, 6, 9, 4, 5] },
  { name: 'DATA', path: [5, 7, 8, 1] },
  { name: 'KEY', path: [0, 8, 1, 2, 10, 3] },
  { name: 'LINK', path: [4, 9, 7, 8, 10, 2] },
  { name: 'FIELD', path: [4, 6, 2, 3, 4] }, // visually same as create in some contexts, but distinct in real ingress. We will use a variant:
  { name: 'XM', path: [5, 7, 0, 8, 1] },
  { name: 'CHAOS', path: [5, 4, 9, 6, 7, 5] },
  { name: 'HARMONY', path: [5, 7, 9, 10, 8, 1, 6, 5] },
  { name: 'ENLIGHTENED', path: [5, 7, 8, 1, 6, 10, 9, 4, 6, 5] },
  { name: 'RESISTANCE', path: [5, 0, 1, 8, 10, 3, 4, 9, 7, 5] },
  { name: 'BEGIN', path: [6, 8, 10, 9, 6] },
  { name: 'END', path: [6, 7, 9, 10, 6] },
  { name: 'COMPLEX', path: [0, 1, 2, 3, 4, 5, 0, 7, 9, 3, 10, 8, 0] },
  { name: 'SIMPLE', path: [5, 6, 1] },
  { name: 'MIND', path: [4, 6, 2, 3, 4] }, // alias of create
  { name: 'SOUL', path: [4, 6, 2, 3, 4] }, // close to create
  { name: 'IDEAS', path: [5, 6, 2, 3, 4, 9, 5] },
  { name: 'DISCOVER', path: [0, 8, 2, 3, 4, 7, 0] },
  { name: 'PEACE', path: [4, 9, 7, 8, 10, 2, 3, 4] },
  { name: 'WAR', path: [5, 6, 1, 0, 5] }, // alias of destroy
  { name: 'CLEAR', path: [5, 7, 9, 4] }
];

export const DEFAULT_GLYPHS: Glyph[] = DEFAULT_GLYPHS_DATA.map(g => ({
  id: `default-${g.name.toLowerCase()}`,
  name: g.name,
  edges: nodesToEdges(g.path)
}));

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
