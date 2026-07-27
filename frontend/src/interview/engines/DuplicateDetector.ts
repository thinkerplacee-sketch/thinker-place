// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Engine 3: Duplicate Detector
// ═══════════════════════════════════════════════════════════════════════════════

import { ENGINE_CONFIG } from "../config/engine.config";

const STOP_WORDS = new Set([
  "the",
  "and",
  "you",
  "your",
  "how",
  "what",
  "can",
  "does",
  "about",
  "with",
  "have",
  "that",
  "this",
  "from",
  "been",
  "would",
  "could",
  "tell",
  "please",
  "describe",
  "explain",
  "walk",
  "through",
  "talk",
  "more",
  "also",
  "just",
  "know",
  "think",
  "said",
  "mentioned",
  "earlier",
  "let",
  "want",
  "like",
  "really",
  "very",
  "some",
  "any",
  "our",
  "will",
  "are",
  "was",
  "were",
  "did",
  "has",
  "had",
  "but",
  "not",
  "for",
  "which",
  "when",
  "where",
  "who",
  "why",
  "into",
  "over",
  "then",
  "than",
]);

function extractTerms(text: string): Map<string, number> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  const freq = new Map<string, number>();
  for (const w of words) {
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return freq;
}

function cosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
  const allTerms = new Set([...a.keys(), ...b.keys()]);
  let dot = 0,
    magA = 0,
    magB = 0;
  for (const term of allTerms) {
    const va = a.get(term) || 0;
    const vb = b.get(term) || 0;
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom > 0 ? dot / denom : 0;
}

function wordOverlapRatio(textA: string, textB: string): number {
  const setA = new Set(
    textA
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w)),
  );
  const setB = new Set(
    textB
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w)),
  );
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const word of setA) {
    if (setB.has(word)) intersection++;
  }
  return intersection / Math.min(setA.size, setB.size);
}

export function isDuplicate(
  newQuestion: string,
  askedQuestions: string[],
  stageName = "Default",
): boolean {
  if (!newQuestion || askedQuestions.length === 0) return false;

  const threshold =
    ENGINE_CONFIG.duplicate.thresholdsByStage[stageName] ??
    ENGINE_CONFIG.duplicate.defaultThreshold;
  const overlapCeiling = ENGINE_CONFIG.duplicate.wordOverlapThreshold;

  const newTerms = extractTerms(newQuestion);
  for (const asked of askedQuestions) {
    if (cosineSimilarity(newTerms, extractTerms(asked)) > threshold) {
      console.warn(
        `[DuplicateDetector] Caught TF-IDF cosine duplicate in stage "${stageName}" (${threshold}): "${newQuestion}" ~ "${asked}"`,
      );
      return true;
    }
    if (wordOverlapRatio(newQuestion, asked) > overlapCeiling) {
      console.warn(
        `[DuplicateDetector] Caught n-gram word overlap duplicate in stage "${stageName}" (${overlapCeiling}): "${newQuestion}" ~ "${asked}"`,
      );
      return true;
    }
  }
  return false;
}
