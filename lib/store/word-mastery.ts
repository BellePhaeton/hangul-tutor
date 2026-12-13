"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { ExerciseType } from "../types";
import { WORDS } from "../data/words";

// ============================================================================
// Word mastery store — simplified SM-2 for vocabulary words
// ============================================================================
//
// Same algorithm as grapheme mastery, but keyed by word ID.
// On every answer:
//   correct:  masteryScore += 10 (max 100), interval = min(30, max(1, interval * 2))
//   wrong:    masteryScore -= 20 (min 0),   interval = 1
// Status:
//   new:        totalSeen === 0
//   learning:   masteryScore < 30
//   reviewing:  30 <= masteryScore < 80
//   mastered:   masteryScore >= 80 AND totalSeen >= 5

export type WordMasteryStatus = "new" | "learning" | "reviewing" | "mastered";

export interface WordMastery {
  wordId: string;
  totalSeen: number;
  totalCorrect: number;
  masteryScore: number;
  interval: number;
  nextReviewAt: string;
  status: WordMasteryStatus;
  lastAnsweredAt: string | null;
}

const MASTERY_MAX = 100;
const INTERVAL_MAX_DAYS = 30;
const MASTERY_GAIN_CORRECT = 10;
const MASTERY_LOSS_WRONG = 20;
const MASTERY_THRESHOLD_MASTERED = 80;
const MASTERY_THRESHOLD_REVIEWING = 30;
const MASTERED_MIN_SEEN = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

function freshMastery(wordId: string): WordMastery {
  const now = new Date().toISOString();
  return {
    wordId,
    totalSeen: 0,
    totalCorrect: 0,
    masteryScore: 0,
    interval: 1,
    nextReviewAt: now,
    status: "new",
    lastAnsweredAt: null,
  };
}

function computeStatus(m: WordMastery): WordMasteryStatus {
  if (m.totalSeen === 0) return "new";
  if (m.masteryScore >= MASTERY_THRESHOLD_MASTERED && m.totalSeen >= MASTERED_MIN_SEEN)
    return "mastered";
  if (m.masteryScore >= MASTERY_THRESHOLD_REVIEWING) return "reviewing";
  return "learning";
}

interface WordMasteryStore {
  mastery: Record<string, WordMastery>;

  /** Record an answer for a word. */
  recordAnswer: (wordId: string, exercise: ExerciseType, correct: boolean) => void;
  /** Get mastery for a single word (returns fresh if missing). */
  get: (wordId: string) => WordMastery;
  /** IDs of words with nextReviewAt <= now. */
  getDueReviews: () => string[];
  /** IDs of words with masteryScore < threshold (default 50). */
  getWeakWords: (threshold?: number) => string[];
  /** Aggregate stats. */
  getStats: () => {
    learned: number;
    mastered: number;
    total: number;
    avgMastery: number;
    dueToday: number;
  };
  /** Reset all word mastery. */
  reset: () => void;
}

function buildInitialMastery(): Record<string, WordMastery> {
  const map: Record<string, WordMastery> = {};
  for (const w of WORDS) {
    map[w.id] = freshMastery(w.id);
  }
  return map;
}

export const useWordMastery = create<WordMasteryStore>()(
  persist(
    (set, get) => ({
      mastery: buildInitialMastery(),

      recordAnswer: (wordId, _exercise, correct) =>
        set((state) => {
          const prev = state.mastery[wordId] ?? freshMastery(wordId);
          const now = new Date();
          const newScore = correct
            ? Math.min(MASTERY_MAX, prev.masteryScore + MASTERY_GAIN_CORRECT)
            : Math.max(0, prev.masteryScore - MASTERY_LOSS_WRONG);
          const newInterval = correct
            ? Math.min(INTERVAL_MAX_DAYS, Math.max(1, prev.interval * 2))
            : 1;
          const nextReviewAt = new Date(
            now.getTime() + newInterval * DAY_MS
          ).toISOString();
          const totalSeen = prev.totalSeen + 1;
          const totalCorrect = prev.totalCorrect + (correct ? 1 : 0);

          const updated: WordMastery = {
            ...prev,
            totalSeen,
            totalCorrect,
            masteryScore: newScore,
            interval: newInterval,
            nextReviewAt,
            lastAnsweredAt: now.toISOString(),
          };
          updated.status = computeStatus(updated);

          return {
            mastery: { ...state.mastery, [wordId]: updated },
          };
        }),

      get: (wordId) => get().mastery[wordId] ?? freshMastery(wordId),

      getDueReviews: () => {
        const now = Date.now();
        return Object.values(get().mastery)
          .filter((m) => m.totalSeen > 0 && new Date(m.nextReviewAt).getTime() <= now)
          .sort(
            (a, b) =>
              new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime()
          )
          .map((m) => m.wordId);
      },

      getWeakWords: (threshold = 50) =>
        Object.values(get().mastery)
          .filter((m) => m.totalSeen > 0 && m.masteryScore < threshold)
          .sort((a, b) => a.masteryScore - b.masteryScore)
          .map((m) => m.wordId),

      getStats: () => {
        const all = Object.values(get().mastery);
        const learned = all.filter((m) => m.totalSeen > 0).length;
        const mastered = all.filter((m) => m.status === "mastered").length;
        const avgMastery =
          all.length === 0
            ? 0
            : Math.round(all.reduce((a, m) => a + m.masteryScore, 0) / all.length);
        const dueToday = get().getDueReviews().length;
        return { learned, mastered, total: all.length, avgMastery, dueToday };
      },

      reset: () => set({ mastery: buildInitialMastery() }),
    }),
    {
      name: "hangul-tutor-word-mastery",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);

// ============================================================================
// Helper hooks
// ============================================================================

/** Returns mastery score for a single word (0..100). */
export function useWordMasteryScore(wordId: string): number {
  return useWordMastery((s) => s.mastery[wordId]?.masteryScore ?? 0);
}

/** Returns status for a single word. */
export function useWordMasteryStatus(wordId: string): WordMasteryStatus {
  return useWordMastery((s) => s.mastery[wordId]?.status ?? "new");
}

/** Aggregate word stats. */
export function useWordMasteryStats() {
  return useWordMastery((s) => s.getStats());
}
