"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { GraphemeMastery, MasteryStatus, ExerciseType } from "../types";
import { ALL_GRAPHEMES } from "../data/graphemes";

// ============================================================================
// Simplified SM-2 algorithm constants
// ============================================================================
//
// On every answer:
//   correct:  masteryScore += 10 (max 100), interval = min(30, max(1, interval * 2))
//   wrong:    masteryScore -= 20 (min 0),   interval = 1
//
// On every app load (applyDecay):
//   For each grapheme not answered today:
//     masteryScore -= 5 * daysSinceLastAnswer (min 0)
//     interval = max(1, floor(interval * 0.8 ^ daysSinceLastAnswer))
//
// Status:
//   new:        totalSeen === 0
//   learning:   masteryScore < 30
//   reviewing:  30 <= masteryScore < 80
//   mastered:   masteryScore >= 80 AND totalSeen >= 10
//
// nextReviewAt = lastAnsweredAt + interval days. Grapheme is "due" when nextReviewAt <= now.

export const MASTERY_MAX = 100;
export const MASTERY_MIN = 0;
export const INTERVAL_MAX_DAYS = 30;
export const MASTERY_DECAY_PER_DAY = 5;
export const MASTERY_GAIN_CORRECT = 10;
export const MASTERY_LOSS_WRONG = 20;
export const MASTERY_THRESHOLD_MASTERED = 80;
export const MASTERY_THRESHOLD_REVIEWING = 30;
export const MASTERED_MIN_SEEN = 10;

const DAY_MS = 24 * 60 * 60 * 1000;

function freshMastery(id: string): GraphemeMastery {
  const now = new Date().toISOString();
  return {
    id,
    totalSeen: 0,
    totalCorrect: 0,
    masteryScore: 0,
    interval: 1,
    nextReviewAt: now, // due immediately for new graphemes
    status: "new",
    lastAnsweredAt: null,
    recentAnswers: [],
  };
}

function buildInitialMastery(): Record<string, GraphemeMastery> {
  const map: Record<string, GraphemeMastery> = {};
  for (const g of ALL_GRAPHEMES) {
    map[g.id] = freshMastery(g.id);
  }
  return map;
}

function computeStatus(m: GraphemeMastery): MasteryStatus {
  if (m.totalSeen === 0) return "new";
  if (m.masteryScore >= MASTERY_THRESHOLD_MASTERED && m.totalSeen >= MASTERED_MIN_SEEN)
    return "mastered";
  if (m.masteryScore >= MASTERY_THRESHOLD_REVIEWING) return "reviewing";
  return "learning";
}

interface MasteryStore {
  mastery: Record<string, GraphemeMastery>;
  /** ISO timestamp of the last time applyDecay was run. */
  lastDecayAt: string;
  /** Whether old progress+weights have been migrated into mastery. */
  migrated: boolean;

  /** Record an answer for a grapheme from any exercise. */
  recordAnswer: (graphemeId: string, exercise: ExerciseType, correct: boolean) => void;

  /** Get mastery for a single grapheme (returns fresh if missing). */
  get: (id: string) => GraphemeMastery;

  /** Get all mastery records. */
  getAll: () => Record<string, GraphemeMastery>;

  /** IDs of graphemes with nextReviewAt <= now (i.e. due for review). */
  getDueReviews: () => string[];

  /** IDs of graphemes with masteryScore < threshold (default 50). */
  getWeakGraphemes: (threshold?: number) => string[];

  /** Aggregate stats for dashboards. */
  getMasteryStats: () => {
    learned: number;
    mastered: number;
    total: number;
    avgMastery: number;
    dueToday: number;
  };

  /** Apply time-based decay to all graphemes. Call once on app load. */
  applyDecay: () => void;

  /** Migrate from old progress + weights stores. Called once. */
  migrateFromLegacy: (legacy: {
    learnedGraphemes: string[];
    weights?: Record<
      string,
      { weight: number; totalSeen: number; totalCorrect: number; mastered: boolean }
    >;
  }) => void;

  /** Mark migration as done without data (no-op for fresh installs). */
  markMigrated: () => void;

  /** Reset everything to fresh state. */
  reset: () => void;
}

export const useMastery = create<MasteryStore>()(
  persist(
    (set, get) => ({
      mastery: buildInitialMastery(),
      lastDecayAt: new Date().toISOString(),
      migrated: false,

      recordAnswer: (graphemeId, exercise, correct) =>
        set((state) => {
          const prev = state.mastery[graphemeId] ?? freshMastery(graphemeId);
          const now = new Date();
          const newScore = correct
            ? Math.min(MASTERY_MAX, prev.masteryScore + MASTERY_GAIN_CORRECT)
            : Math.max(MASTERY_MIN, prev.masteryScore - MASTERY_LOSS_WRONG);
          const newInterval = correct
            ? Math.min(INTERVAL_MAX_DAYS, Math.max(1, prev.interval * 2))
            : 1;
          const nextReviewAt = new Date(
            now.getTime() + newInterval * DAY_MS
          ).toISOString();
          const totalSeen = prev.totalSeen + 1;
          const totalCorrect = prev.totalCorrect + (correct ? 1 : 0);
          const recentAnswers = [
            ...prev.recentAnswers,
            { exercise, correct, at: now.toISOString() },
          ].slice(-20);

          const updated: GraphemeMastery = {
            ...prev,
            totalSeen,
            totalCorrect,
            masteryScore: newScore,
            interval: newInterval,
            nextReviewAt,
            lastAnsweredAt: now.toISOString(),
            recentAnswers,
          };
          updated.status = computeStatus(updated);

          return {
            mastery: { ...state.mastery, [graphemeId]: updated },
          };
        }),

      get: (id) => get().mastery[id] ?? freshMastery(id),

      getAll: () => get().mastery,

      getDueReviews: () => {
        const now = Date.now();
        return Object.values(get().mastery)
          .filter((m) => m.totalSeen > 0 && new Date(m.nextReviewAt).getTime() <= now)
          .sort((a, b) => new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime())
          .map((m) => m.id);
      },

      getWeakGraphemes: (threshold = 50) =>
        Object.values(get().mastery)
          .filter((m) => m.totalSeen > 0 && m.masteryScore < threshold)
          .sort((a, b) => a.masteryScore - b.masteryScore)
          .map((m) => m.id),

      getMasteryStats: () => {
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

      applyDecay: () =>
        set((state) => {
          const lastDecay = new Date(state.lastDecayAt);
          const now = new Date();
          const daysSince = Math.floor((now.getTime() - lastDecay.getTime()) / DAY_MS);
          if (daysSince <= 0) return state; // nothing to decay yet

          const newMastery = { ...state.mastery };
          for (const id of Object.keys(newMastery)) {
            const m = newMastery[id];
            if (m.totalSeen === 0) continue; // skip unseen graphemes

            // Days since last answer (for individual decay)
            const lastAnswered = m.lastAnsweredAt ? new Date(m.lastAnsweredAt) : null;
            const daysSinceAnswered = lastAnswered
              ? Math.floor((now.getTime() - lastAnswered.getTime()) / DAY_MS)
              : 999;
            if (daysSinceAnswered <= 0) continue; // answered today, no decay

            const decayDays = Math.min(daysSince, daysSinceAnswered);
            const decayAmount = decayDays * MASTERY_DECAY_PER_DAY;
            const newScore = Math.max(MASTERY_MIN, m.masteryScore - decayAmount);
            const newInterval = Math.max(
              1,
              Math.floor(m.interval * Math.pow(0.8, decayDays))
            );
            const updated: GraphemeMastery = {
              ...m,
              masteryScore: newScore,
              interval: newInterval,
            };
            updated.status = computeStatus(updated);
            newMastery[id] = updated;
          }
          return { mastery: newMastery, lastDecayAt: now.toISOString() };
        }),

      migrateFromLegacy: (legacy) =>
        set((state) => {
          if (state.migrated) return state; // already migrated
          const newMastery = { ...state.mastery };

          // 1. From learnedGraphemes: graphemes the user marked as learned
          //    → set mastery to 60, interval to 7 days, status to "reviewing"
          for (const id of legacy.learnedGraphemes) {
            const prev = newMastery[id] ?? freshMastery(id);
            if (prev.totalSeen === 0) {
              // Only migrate if no real data yet
              const now = new Date();
              const migrated: GraphemeMastery = {
                ...prev,
                masteryScore: 60,
                interval: 7,
                nextReviewAt: new Date(now.getTime() + 7 * DAY_MS).toISOString(),
                lastAnsweredAt: now.toISOString(),
                totalSeen: 5, // assume some practice happened
                totalCorrect: 4,
              };
              migrated.status = computeStatus(migrated);
              newMastery[id] = migrated;
            }
          }

          // 2. From weights: graphemes with practice data
          if (legacy.weights) {
            for (const [id, w] of Object.entries(legacy.weights)) {
              if (w.totalSeen === 0) continue;
              const prev = newMastery[id] ?? freshMastery(id);
              // Convert weight (0..10, higher = worse) to mastery score (0..100, higher = better)
              // weight=0 → mastery=70 (good), weight=10 → mastery=20 (bad)
              const baseFromWeight = 70 - w.weight * 5;
              const accuracy = w.totalSeen === 0 ? 0 : w.totalCorrect / w.totalSeen;
              const masteryFromAccuracy = Math.round(accuracy * 100);
              // Take the lower of the two (conservative)
              const finalScore = Math.min(baseFromWeight, masteryFromAccuracy);
              const interval = w.weight >= 5 ? 1 : w.mastered ? 14 : 3;
              const now = new Date();
              const migrated: GraphemeMastery = {
                ...prev,
                totalSeen: Math.max(prev.totalSeen, w.totalSeen),
                totalCorrect: Math.max(prev.totalCorrect, w.totalCorrect),
                masteryScore: Math.max(prev.masteryScore, finalScore),
                interval,
                nextReviewAt: new Date(now.getTime() + interval * DAY_MS).toISOString(),
                lastAnsweredAt: now.toISOString(),
              };
              migrated.status = computeStatus(migrated);
              newMastery[id] = migrated;
            }
          }

          return { mastery: newMastery, migrated: true };
        }),

      markMigrated: () => set({ migrated: true }),

      reset: () =>
        set({
          mastery: buildInitialMastery(),
          lastDecayAt: new Date().toISOString(),
          migrated: true, // fresh install doesn't need migration
        }),
    }),
    {
      name: "hangul-tutor-mastery",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);

// ============================================================================
// Helper hooks (selector shortcuts for components)
// ============================================================================

/** Returns mastery score for a single grapheme (0..100). */
export function useMasteryScore(graphemeId: string): number {
  return useMastery((s) => s.mastery[graphemeId]?.masteryScore ?? 0);
}

/** Returns status for a single grapheme. */
export function useMasteryStatus(graphemeId: string): MasteryStatus {
  return useMastery((s) => s.mastery[graphemeId]?.status ?? "new");
}

/** Returns count of graphemes due for review today. */
export function useDueTodayCount(): number {
  return useMastery((s) => {
    const now = Date.now();
    return Object.values(s.mastery).filter(
      (m) => m.totalSeen > 0 && new Date(m.nextReviewAt).getTime() <= now
    ).length;
  });
}

/** Returns aggregate mastery stats. */
export function useMasteryStats() {
  return useMastery((s) => {
    const all = Object.values(s.mastery);
    const learned = all.filter((m) => m.totalSeen > 0).length;
    const mastered = all.filter((m) => m.status === "mastered").length;
    const avgMastery =
      all.length === 0
        ? 0
        : Math.round(all.reduce((a, m) => a + m.masteryScore, 0) / all.length);
    const now = Date.now();
    const dueToday = all.filter(
      (m) => m.totalSeen > 0 && new Date(m.nextReviewAt).getTime() <= now
    ).length;
    return { learned, mastered, total: all.length, avgMastery, dueToday };
  });
}
