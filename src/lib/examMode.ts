import { Glyph } from './glyphNodes';
import { getAllGlyphs } from './glyphLibrary';

export const EXAM_QUESTION_COUNT = 20;
export const EXAM_POINTS_PER_QUESTION = 5;
export const EXAM_PREP_COUNTDOWN_MS = 3000;
export const EXAM_QUESTION_TIME_MS = 5000;

export interface ExamQuestion {
  glyph: Glyph;
  correctName: string;
  options: string[];
}

export interface ExamAnswer {
  questionIndex: number;
  selectedName: string | null;
  correct: boolean;
  timedOut: boolean;
}

function getShapeKey(edges: Glyph['edges']): string {
  return [...edges.map((e) => `${e.from}-${e.to}`)].sort().join('|');
}

export function groupGlyphsByShape(glyphs: Glyph[]): Map<string, Glyph[]> {
  const groups = new Map<string, Glyph[]>();
  for (const g of glyphs) {
    const key = getShapeKey(g.edges);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(g);
  }
  return groups;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateExamQuestions(count = EXAM_QUESTION_COUNT): ExamQuestion[] {
  const allGlyphs = getAllGlyphs();
  const shapeGroups = groupGlyphsByShape(allGlyphs);
  const shapeKeys = shuffle([...shapeGroups.keys()]);

  const questionCount = Math.min(count, shapeKeys.length);
  const questions: ExamQuestion[] = [];

  for (let i = 0; i < questionCount; i++) {
    const group = shapeGroups.get(shapeKeys[i])!;
    const displayGlyph = group[Math.floor(Math.random() * group.length)];

    const synonymNames = [...new Set(group.map((g) => g.name))];
    const correctName = synonymNames[Math.floor(Math.random() * synonymNames.length)];

    const wrongNames: string[] = [];
    const excludedNames = new Set(synonymNames);

    for (const otherKey of shuffle(shapeKeys.filter((k) => k !== shapeKeys[i]))) {
      if (wrongNames.length >= 3) break;
      const otherGroup = shapeGroups.get(otherKey)!;
      for (const g of otherGroup) {
        if (!excludedNames.has(g.name)) {
          wrongNames.push(g.name);
          excludedNames.add(g.name);
          break;
        }
      }
    }

    if (wrongNames.length < 3) return questions;

    questions.push({
      glyph: displayGlyph,
      correctName,
      options: shuffle([correctName, ...wrongNames.slice(0, 3)]),
    });
  }

  return questions;
}

export function scoreExam(answers: ExamAnswer[]): number {
  return answers.filter((a) => a.correct).length * EXAM_POINTS_PER_QUESTION;
}

export interface ReversedExamQuestion {
  glyph: Glyph;
  displayName: string;
}

export interface ReversedExamAnswer {
  questionIndex: number;
  drawnEdges: Glyph['edges'];
  correct: boolean;
  timedOut: boolean;
}

export function generateReversedExamQuestions(count = EXAM_QUESTION_COUNT): ReversedExamQuestion[] {
  const allGlyphs = getAllGlyphs();
  const shapeGroups = groupGlyphsByShape(allGlyphs);
  const shapeKeys = shuffle([...shapeGroups.keys()]);

  const questionCount = Math.min(count, shapeKeys.length);
  const questions: ReversedExamQuestion[] = [];

  for (let i = 0; i < questionCount; i++) {
    const group = shapeGroups.get(shapeKeys[i])!;
    const glyph = group[Math.floor(Math.random() * group.length)];
    questions.push({
      glyph,
      displayName: glyph.name,
    });
  }

  return questions;
}

export function scoreReversedExam(answers: ReversedExamAnswer[]): number {
  return answers.filter((a) => a.correct).length * EXAM_POINTS_PER_QUESTION;
}
