"use client";

import { Grapheme, GraphemeMastery } from "./types";
import { ALL_GRAPHEMES } from "./data/graphemes";
import {
  MASTERY_THRESHOLD_MASTERED,
} from "./store/mastery";

/**
 * Pick the next grapheme to show, weighted by mastery state.
 *
 * Selection priority (highest to lowest):
 *   1. Graphemes that are "due" (nextReviewAt <= now) — these need review
 *   2. Graphemes with low masteryScore (still learning)
 *   3. New graphemes (totalSeen === 0) — normal priority
 *   4. Mastered graphemes — lowest priority (rarely shown)
 *
 * Concrete scoring formula:
 *   score = (due ? 30 : 0) + (100 - masteryScore) + (status==="new" ? 10 : 0)
 *           - (status==="mastered" ? 50 : 0) + random() * 5
 *
 * The last shown grapheme is excluded to avoid back-to-back repeats.
 */
export function pickNextGrapheme(
  mastery: Record<string, GraphemeMastery>,
  lastId: string | null,
  pool: Grapheme[] = ALL_GRAPHEMES
): Grapheme {
  const now = Date.now();
  const candidates = pool.filter((g) => g.id !== lastId);
  if (candidates.length === 0) return pool[0] ?? ALL_GRAPHEMES[0];
  if (candidates.length === 1) return candidates[0];

  const scores = candidates.map((g) => {
    const m = mastery[g.id];
    if (!m) return 10 + Math.random() * 5; // fresh grapheme — moderate priority
    const due = new Date(m.nextReviewAt).getTime() <= now;
    const dueBonus = due ? 30 : 0;
    const weaknessBonus = 100 - m.masteryScore; // 0..100, higher = weaker
    const newBonus = m.status === "new" ? 10 : 0;
    const masteredPenalty = m.status === "mastered" ? 50 : 0;
    return dueBonus + weaknessBonus + newBonus - masteredPenalty + Math.random() * 5;
  });

  // Pick the highest score (weighted random — soft max via softmax-like sampling)
  // For simplicity, just pick argmax with some randomness.
  const maxScore = Math.max(...scores);
  // Pick from candidates whose score is within 5 of max (near-ties)
  const topCandidates = candidates.filter((_, i) => scores[i] >= maxScore - 5);
  return topCandidates[Math.floor(Math.random() * topCandidates.length)];
}

/**
 * Picks 3 distractors for the multiple-choice mode.
 * Prefers graphemes from the same subcategory, then same category, then any.
 */
export function pickDistractors(target: Grapheme, count: number): Grapheme[] {
  const sameSub = ALL_GRAPHEMES.filter(
    (g) => g.id !== target.id && g.subcategory === target.subcategory
  );
  const sameCat = ALL_GRAPHEMES.filter(
    (g) =>
      g.id !== target.id &&
      g.subcategory !== target.subcategory &&
      g.category === target.category
  );
  const others = ALL_GRAPHEMES.filter(
    (g) => g.id !== target.id && g.category !== target.category
  );

  const shuffle = <T>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const pool = [...shuffle(sameSub), ...shuffle(sameCat), ...shuffle(others)];
  return pool.slice(0, count);
}

/**
 * Color for a grapheme in the heat map, based on mastery score and status.
 * Returns a CSS color string.
 *   - mastered: emerald green
 *   - high mastery (>=80): light green
 *   - mid mastery (30..80): teal → yellow gradient
 *   - low mastery (<30): yellow → red gradient
 *   - new (never seen): border grey
 */
export function masteryToColor(m: GraphemeMastery): string {
  if (m.totalSeen === 0) return "#e6e0d8"; // border grey — never seen
  if (m.status === "mastered") return "#5b8c5a"; // success green
  const score = m.masteryScore;
  if (score >= 80) return "#b0c4b1"; // teal — balanced
  if (score >= 30) {
    // yellow → teal gradient (30..80)
    const t = (score - 30) / 50;
    return lerpColor("#e5b567", "#b0c4b1", t);
  }
  // red → yellow gradient (0..30)
  const t = score / 30;
  return lerpColor("#c8553d", "#e5b567", t);
}

function lerpColor(a: string, b: string, t: number): string {
  const pa = hexToRgb(a);
  const pb = hexToRgb(b);
  const r = Math.round(pa.r + (pb.r - pa.r) * t);
  const g = Math.round(pa.g + (pb.g - pa.g) * t);
  const bl = Math.round(pa.b + (pb.b - pa.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

// ============================================================================
// Backwards-compatible helpers for the ring training module
// (kept so the old ring code still imports cleanly while we migrate it)
// ============================================================================

/**
 * @deprecated Use pickNextGrapheme(mastery, lastId, pool) directly.
 * Adapter that takes a weights map (legacy) — converts weight to a pseudo-mastery.
 */
export function pickNextGraphemeFromWeights(
  weights: Record<string, { weight: number; masteryScore?: number; status?: string }>,
  lastId: string | null,
  pool: Grapheme[] = ALL_GRAPHEMES
): Grapheme {
  const now = Date.now();
  const candidates = pool.filter((g) => g.id !== lastId);
  if (candidates.length === 0) return pool[0] ?? ALL_GRAPHEMES[0];
  if (candidates.length === 1) return candidates[0];

  const scores = candidates.map((g) => {
    const w = weights[g.id];
    if (!w) return 10 + Math.random() * 5;
    const pseudoMastery = w.masteryScore ?? Math.max(0, 70 - w.weight * 5);
    const weaknessBonus = 100 - pseudoMastery;
    const masteredPenalty = w.status === "mastered" ? 50 : 0;
    return weaknessBonus - masteredPenalty + Math.random() * 5;
  });

  const maxScore = Math.max(...scores);
  const topCandidates = candidates.filter((_, i) => scores[i] >= maxScore - 5);
  return topCandidates[Math.floor(Math.random() * topCandidates.length)];
}

// Re-export for backward compatibility
export const MAX_WEIGHT = 10;
export const STREAK_THRESHOLD = 5;
