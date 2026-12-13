"use client";

import { useEffect } from "react";
import { useMastery } from "./store/mastery";
import { useProgress } from "./store/progress";
import { useWeights } from "./store/weights";
import { WeightedGrapheme } from "./types";

/**
 * One-time initialization hook for the mastery store.
 *
 * On app load:
 *   1. If not yet migrated, read old `progress.learnedGraphemes` and `weights.weights`,
 *      and migrate them into the unified mastery store.
 *   2. Apply time-based decay (masteryScore -= 5 per day of no practice).
 *
 * This hook is idempotent and safe to call multiple times — the `migrated` flag
 * in the mastery store prevents duplicate migration, and `applyDecay` is a no-op
 * if no days have passed since the last decay.
 *
 * Call this once from the root layout.
 */
export function useMasteryBootstrap() {
  const migrated = useMastery((s) => s.migrated);
  const migrateFromLegacy = useMastery((s) => s.migrateFromLegacy);
  const markMigrated = useMastery((s) => s.markMigrated);
  const applyDecay = useMastery((s) => s.applyDecay);

  const learnedGraphemes = useProgress((s) => s.learnedGraphemes);
  const weightsMap = useWeights((s) => s.weights);

  useEffect(() => {
    // Step 1: Migrate legacy data once
    if (!migrated) {
      // Check if there's anything to migrate
      const hasLegacyData =
        learnedGraphemes.length > 0 ||
        Object.values(weightsMap).some((w) => w.totalSeen > 0);

      if (hasLegacyData) {
        migrateFromLegacy({
          learnedGraphemes,
          weights: Object.fromEntries(
            Object.entries(weightsMap).map(([id, w]: [string, WeightedGrapheme]) => [
              id,
              {
                weight: w.weight,
                totalSeen: w.totalSeen,
                totalCorrect: w.totalCorrect,
                mastered: w.mastered,
              },
            ])
          ),
        });
      } else {
        markMigrated();
      }
    }

    // Step 2: Apply decay (idempotent — no-op if no days have passed)
    applyDecay();
  }, [
    migrated,
    learnedGraphemes,
    weightsMap,
    migrateFromLegacy,
    markMigrated,
    applyDecay,
  ]);
}
