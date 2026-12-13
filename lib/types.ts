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

// Vocabulary word categories (topical grouping for the dictionary and training)
export type WordCategory =
  | "food"
  | "family"
  | "numbers"
  | "nature"
  | "body"
  | "time"
  | "actions"
  | "pronouns"
  | "adjectives"
  | "objects";

export interface Word {
  id: string;
  hangul: string;
  romanization: string;
  translations: { ru: string; en: string };
  /** ID of the grapheme this word starts with (or contains prominently) */
  graphemeId: string;
  level: "basic" | "intermediate";
  /** Topical category for grouping in the dictionary and training filters */
  category: WordCategory;
}

export type ExerciseType =
  | "recognition-a" // grapheme -> choose romanization
  | "recognition-b" // romanization -> choose grapheme
  | "audio"
  | "syllables"
  | "writing"
  | "words"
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

// ============================================================================
// Unified Grapheme Mastery (replaces WeightedGrapheme + learnedGraphemes)
// ============================================================================

export type MasteryStatus = "new" | "learning" | "reviewing" | "mastered";

/**
 * Unified per-grapheme mastery state.
 *
 * Simplified SM-2 algorithm:
 *   - Correct answer: masteryScore += 10 (capped at 100), interval × 2 (capped at 30 days)
 *   - Wrong answer:   masteryScore -= 20 (min 0), interval = 1 day
 *   - Decay:          every day without practice, masteryScore -= 5 (min 0),
 *                     interval × 0.8 (min 1 day)
 *
 * Status thresholds:
 *   - "new":        totalSeen === 0
 *   - "learning":   masteryScore < 30
 *   - "reviewing":  30 <= masteryScore < 80
 *   - "mastered":   masteryScore >= 80 AND totalSeen >= 10
 *
 * nextReviewAt = lastAnsweredAt + interval days.
 * A grapheme is "due" when nextReviewAt <= now.
 */
export interface GraphemeMastery {
  id: string;
  /** Total times this grapheme was answered across all exercises. */
  totalSeen: number;
  /** Total correct answers. */
  totalCorrect: number;
  /** Unified mastery score 0..100. Higher = better mastered. Decays over time. */
  masteryScore: number;
  /** Days until next review. Doubled on correct, reset to 1 on wrong. Max 30. */
  interval: number;
  /** ISO timestamp when this grapheme should next be reviewed. */
  nextReviewAt: string;
  /** Computed status for UI. */
  status: MasteryStatus;
  /** ISO timestamp of last answer, or null if never answered. */
  lastAnsweredAt: string | null;
  /** Last 20 answers across all exercises, newest at end. */
  recentAnswers: { exercise: ExerciseType; correct: boolean; at: string }[];
}

/**
 * Record of a single answer event — stored in recentAnswers of GraphemeMastery.
 */
export interface AnswerRecord {
  exercise: ExerciseType;
  correct: boolean;
  at: string;
}
