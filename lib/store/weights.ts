"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { WeightedGrapheme } from "../types";
import { ALL_GRAPHEMES } from "../data/graphemes";

// Algorithm constants — kept here for clarity, see lib/spaced-repetition.ts for usage
export const MAX_WEIGHT = 10;
export const WEIGHT_MULTIPLIER = 2;
export const STREAK_THRESHOLD = 5; // 5 correct in a row drops weight to 0
export const MASTERED_MIN_SEEN = 10;
export const MASTERED_MIN_ACCURACY = 0.9;
export const MASTERED_BASE_PROB = 0.1;

interface WeightsState {
  weights: Record<string, WeightedGrapheme>;
  /** Last grapheme shown — used to avoid back-to-back repeats. */
  lastId: string | null;
}

interface WeightsStore extends WeightsState {
  /** Returns the WeightedGrapheme for the given id, creating a fresh one if missing. */
  get: (id: string) => WeightedGrapheme;
  /** Overwrites the WeightedGrapheme for the given id (used after answer processing). */
  set: (id: string, w: WeightedGrapheme) => void;
  /** Sets the last shown id (to prevent back-to-back repeats). */
  setLastId: (id: string) => void;
  /** Resets all weights to initial state (keeps nothing). */
  reset: () => void;
  /** Resets weights for a single grapheme. */
  resetOne: (id: string) => void;
}

function freshWeight(id: string): WeightedGrapheme {
  return {
    id,
    weight: 0,
    correctStreak: 0,
    totalSeen: 0,
    totalCorrect: 0,
    mastered: false,
    lastAnswered: null,
  };
}

function buildInitialWeights(): Record<string, WeightedGrapheme> {
  const map: Record<string, WeightedGrapheme> = {};
  for (const g of ALL_GRAPHEMES) {
    map[g.id] = freshWeight(g.id);
  }
  return map;
}

export const useWeights = create<WeightsStore>()(
  persist(
    (set, get) => ({
      weights: buildInitialWeights(),
      lastId: null,

      get: (id) => {
        const existing = get().weights[id];
        if (existing) return existing;
        // If somehow missing (e.g. new grapheme added later), return a fresh one
        return freshWeight(id);
      },

      set: (id, w) =>
        set((state) => ({
          weights: { ...state.weights, [id]: w },
        })),

      setLastId: (id) => set({ lastId: id }),

      reset: () =>
        set({
          weights: buildInitialWeights(),
          lastId: null,
        }),

      resetOne: (id) =>
        set((state) => ({
          weights: { ...state.weights, [id]: freshWeight(id) },
        })),
    }),
    {
      name: "hangul-tutor-weights",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);
