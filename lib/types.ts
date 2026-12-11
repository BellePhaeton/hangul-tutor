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
  | "writing";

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
