// Core domain types for Hangul Tutor

export type GraphemeCategory = "consonant" | "vowel";

export type ConsonantSubcategory = "basic" | "aspirated" | "tense";

export type VowelSubcategory = "basic" | "diphthong-i" | "diphthong-ii";

export interface Grapheme {
  /** Stable identifier, e.g. "giyeok" */
  id: string;
  /** The character itself, e.g. "ㄱ" */
  char: string;
  category: GraphemeCategory;
  subcategory: ConsonantSubcategory | VowelSubcategory;
  /** Revised Romanization, e.g. "g" */
  romanization: string;
  /** Short phonetic description */
  sound: string;
  /** Korean name of the letter (consonants only) */
  name?: { ru: string; en: string; ko: string };
  /** Order of strokes (count) for writing exercise */
  strokeCount: number;
  /** Notes about pronunciation */
  notes?: { ru: string; en: string };
  /** IDs of example words */
  exampleWords: string[];
}

export interface Word {
  id: string;
  hangul: string;
  romanization: string;
  translations: { ru: string; en: string };
  /** ID of the grapheme this word starts with (or contains prominently) */
  graphemeId: string;
  level: "basic" | "intermediate";
}

export type ExerciseType =
  | "recognition-a" // grapheme -> choose romanization
  | "recognition-b" // romanization -> choose grapheme
  | "audio"
  | "syllables"
  | "writing"
  | "ring"; // endless weighted practice (spaced repetition)

// ============================================================================
// Ring training (endless weighted practice)
// ============================================================================

/**
 * Weighted grapheme — per-grapheme state for the endless ring training module.
 *
 * Algorithm:
 *   - Every wrong answer: weight += 2 (capped at MAX_WEIGHT=10)
 *   - Every correct answer: weight -= 1 (min 0)
 *   - 5 correct answers in a row (streak): weight drops to 0 immediately
 *   - When weight=0 AND totalSeen>=10 AND accuracy>=0.9: status becomes "mastered",
 *     base probability drops to 0.1 (still appears, but rarely)
 *
 * Probability of being picked next is proportional to:
 *   baseProb + weight * WEIGHT_MULTIPLIER
 * where baseProb=1 for normal, 0.1 for mastered, WEIGHT_MULTIPLIER=2.
 *
 * To avoid showing the same grapheme twice in a row, the previous id is excluded.
 */
export interface WeightedGrapheme {
  id: string;
  /** Current weight, 0..MAX_WEIGHT. Higher = appears more often. */
  weight: number;
  /** Correct answers in a row (resets on wrong answer). */
  correctStreak: number;
  /** Total times this grapheme was shown. */
  totalSeen: number;
  /** Total correct answers. */
  totalCorrect: number;
  /** True when grapheme is considered "mastered" — weight 0, seen 10+, accuracy 90%+. */
  mastered: boolean;
  /** ISO timestamp of last answer. */
  lastAnswered: string | null;
}

export type RingDirection = "a" | "b"; // A: grapheme -> RR, B: RR -> grapheme
export type RingAnswerMode = "buttons" | "input";

export interface RingSessionStats {
  /** Total answers in current session. */
  total: number;
  /** Correct answers in current session. */
  correct: number;
  /** Current streak across all graphemes (resets on any wrong answer). */
  sessionStreak: number;
  /** Best streak this session. */
  bestStreak: number;
  /** Last 20 answers as booleans (true=correct), oldest first. */
  recent: boolean[];
  /** ISO timestamp when session started. */
  startedAt: string;
}

export interface ExerciseStats {
  correct: number;
  wrong: number;
  lastSession: string | null;
}

export interface ProgressState {
  version: string;
  learnedGraphemes: string[];
  stats: Partial<Record<ExerciseType, ExerciseStats>>;
  achievements: string[];
  settings: {
    language: "ru" | "en";
    audioEnabled: boolean;
  };
}
