"use client";

import { Grapheme, WeightedGrapheme } from "./types";
import { ALL_GRAPHEMES } from "./data/graphemes";
import {
  MAX_WEIGHT,
  WEIGHT_MULTIPLIER,
  STREAK_THRESHOLD,
  MASTERED_MIN_SEEN,
  MASTERED_MIN_ACCURACY,
  MASTERED_BASE_PROB,
} from "./store/weights";

/**
 * Pick the next grapheme to show, weighted by current WeightedGrapheme state.
 *
 * Probability of a grapheme being picked is proportional to:
 *   baseProb + weight * WEIGHT_MULTIPLIER
 *
 * - baseProb = 1 for normal graphemes, MASTERED_BASE_PROB (0.1) for mastered ones
 * - The last shown grapheme is excluded to avoid back-to-back repeats
 * - If only one grapheme is available (edge case), it is returned anyway
 */
export function pickNextGrapheme(
  weights: Record<string, WeightedGrapheme>,
  lastId: string | null,
  pool: Grapheme[] = ALL_GRAPHEMES
): Grapheme {
  const candidates = pool.filter((g) => g.id !== lastId);
  // Edge case: only one or zero candidates after exclusion
  if (candidates.length === 0) return pool[0] ?? ALL_GRAPHEMES[0];
  if (candidates.length === 1) return candidates[0];

  // Build weighted probabilities
  const probs = candidates.map((g) => {
    const w = weights[g.id];
    if (!w) return 1; // fresh grapheme
    const base = w.mastered ? MASTERED_BASE_PROB : 1;
    return base + w.weight * WEIGHT_MULTIPLIER;
  });

  const total = probs.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= probs[i];
    if (r <= 0) return candidates[i];
  }
  // Fallback (shouldn't reach here due to floating point, but just in case)
  return candidates[candidates.length - 1];
}

/**
 * Update a WeightedGrapheme after an answer.
 *
 * Rules:
 *   - Wrong answer: weight += 2 (capped at MAX_WEIGHT), correctStreak = 0
 *   - Correct answer: correctStreak += 1
 *     - If correctStreak >= STREAK_THRESHOLD (5): weight = 0
 *     - Else: weight = max(0, weight - 1)
 *   - Always: totalSeen += 1, totalCorrect += (correct ? 1 : 0), lastAnswered = now
 *   - Mastered flag is recomputed:
 *       mastered = weight === 0 && totalSeen >= 10 && accuracy >= 0.9
 *
 * Returns the updated WeightedGrapheme (a new object — does not mutate input).
 */
export function updateAfterAnswer(
  prev: WeightedGrapheme,
  correct: boolean
): WeightedGrapheme {
  let { weight, correctStreak, totalSeen, totalCorrect } = prev;
  totalSeen += 1;
  if (correct) {
    totalCorrect += 1;
    correctStreak += 1;
    if (correctStreak >= STREAK_THRESHOLD) {
      weight = 0;
    } else {
      weight = Math.max(0, weight - 1);
    }
  } else {
    correctStreak = 0;
    weight = Math.min(MAX_WEIGHT, weight + 2);
  }

  const accuracy = totalSeen === 0 ? 0 : totalCorrect / totalSeen;
  const mastered =
    weight === 0 &&
    totalSeen >= MASTERED_MIN_SEEN &&
    accuracy >= MASTERED_MIN_ACCURACY;

  return {
    ...prev,
    weight,
    correctStreak,
    totalSeen,
    totalCorrect,
    mastered,
    lastAnswered: new Date().toISOString(),
  };
}

/**
 * Picks 3 distractors for the multiple-choice mode.
 * Prefers graphemes from the same subcategory, then same category, then any.
 * Excludes the target and avoids duplicates.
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
 * Color for a grapheme in the heat map, based on weight and mastered status.
 * Returns a CSS color string.
 *   - mastered: emerald green
 *   - weight 0: light green
 *   - weight 1-3: yellow → orange
 *   - weight 4-6: orange → red
 *   - weight 7+: deep red
 */
export function weightToColor(w: WeightedGrapheme): string {
  if (w.mastered) return "#5b8c5a"; // success green
  if (w.weight === 0) {
    if (w.totalSeen === 0) return "#e6e0d8"; // border grey — never seen
    return "#b0c4b1"; // teal — seen and balanced
  }
  if (w.weight <= 3) {
    // yellow → orange gradient
    const t = w.weight / 3;
    return lerpColor("#e5b567", "#c8553d", t);
  }
  if (w.weight <= 6) {
    const t = (w.weight - 3) / 3;
    return lerpColor("#c8553d", "#8b1e1e", t);
  }
  return "#8b1e1e"; // deep red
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
