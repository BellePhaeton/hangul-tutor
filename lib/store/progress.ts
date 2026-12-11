"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { ExerciseType, ProgressState } from "../types";

const INITIAL: ProgressState = {
  version: "1.0",
  learnedGraphemes: [],
  stats: {},
  achievements: [],
  settings: {
    language: "ru",
    audioEnabled: true,
  },
};

interface ProgressStore extends ProgressState {
  markGraphemeLearned: (id: string) => void;
  unmarkGraphemeLearned: (id: string) => void;
  recordAnswer: (exercise: ExerciseType, correct: boolean) => void;
  addAchievement: (id: string) => void;
  setLanguage: (lang: "ru" | "en") => void;
  setAudioEnabled: (enabled: boolean) => void;
  reset: () => void;
}

export const useProgress = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...INITIAL,
      markGraphemeLearned: (id) =>
        set((state) => ({
          learnedGraphemes: state.learnedGraphemes.includes(id)
            ? state.learnedGraphemes
            : [...state.learnedGraphemes, id],
        })),
      unmarkGraphemeLearned: (id) =>
        set((state) => ({
          learnedGraphemes: state.learnedGraphemes.filter((g) => g !== id),
        })),
      recordAnswer: (exercise, correct) =>
        set((state) => {
          const prev = state.stats[exercise] ?? {
            correct: 0,
            wrong: 0,
            lastSession: null,
          };
          return {
            stats: {
              ...state.stats,
              [exercise]: {
                correct: prev.correct + (correct ? 1 : 0),
                wrong: prev.wrong + (correct ? 0 : 1),
                lastSession: new Date().toISOString(),
              },
            },
          };
        }),
      addAchievement: (id) =>
        set((state) => ({
          achievements: state.achievements.includes(id)
            ? state.achievements
            : [...state.achievements, id],
        })),
      setLanguage: (lang) =>
        set((state) => ({
          settings: { ...state.settings, language: lang },
        })),
      setAudioEnabled: (enabled) =>
        set((state) => ({
          settings: { ...state.settings, audioEnabled: enabled },
        })),
      reset: () => set({ ...INITIAL }),
    }),
    {
      name: "hangul-tutor-progress",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);

/**
 * Returns total accuracy across all exercises.
 */
export function useTotalAccuracy(): number {
  const stats = useProgress((s) => s.stats);
  let correct = 0;
  let total = 0;
  Object.values(stats).forEach((s) => {
    if (s) {
      correct += s.correct;
      total += s.correct + s.wrong;
    }
  });
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

/**
 * Returns learned graphemes count out of total 40.
 */
export function useLearnedCount(): { learned: number; total: number } {
  const learnedGraphemes = useProgress((s) => s.learnedGraphemes);
  return { learned: learnedGraphemes.length, total: 40 };
}
