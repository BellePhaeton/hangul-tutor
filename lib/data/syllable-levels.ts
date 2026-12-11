// ============================================================================
// Syllable training levels — progressive difficulty
// ============================================================================
//
// Level 1: CV with basic consonants (9) + basic vowels (5) = 45 syllables
//          Good for absolute beginners — just learning how syllables form.
// Level 2: CV with ALL 19 consonants + ALL 21 vowels = 399 syllables
//          Covers the full alphabet in CV form.
// Level 3: CV + CVC with 7 single finals (ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ)
//          Introduces the concept of final consonants.
// Level 4: Everything — CV, CVC, CVCC with all 27 finals (incl. compound)
//          Full coverage of all modern Hangul syllable structures.

export interface SyllableLevel {
  id: number;
  name: { ru: string; en: string };
  description: { ru: string; en: string };
  /** Allowed initial indices (0..18). */
  allowedInitials?: number[];
  /** Allowed medial indices (0..20). */
  allowedMedials?: number[];
  /** Allowed final indices (1..27). Pass undefined or [] to forbid finals. */
  allowedFinals?: number[];
  /** Whether to allow final consonant at all. */
  allowFinal: boolean;
}

export const LEVELS: SyllableLevel[] = [
  {
    id: 1,
    name: { ru: "Уровень 1: Старт", en: "Level 1: Start" },
    description: {
      ru: "Только CV: базовые согласные (9) + базовые гласные (5). 45 простых слогов.",
      en: "CV only: 9 basic consonants + 5 basic vowels. 45 simple syllables.",
    },
    // ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ — indices 0, 2, 3, 5, 6, 7, 9, 11, 12
    allowedInitials: [0, 2, 3, 5, 6, 7, 9, 11, 12],
    // ㅏ ㅓ ㅗ ㅜ ㅣ — indices 0, 4, 8, 13, 20
    allowedMedials: [0, 4, 8, 13, 20],
    allowFinal: false,
  },
  {
    id: 2,
    name: { ru: "Уровень 2: Полный CV", en: "Level 2: Full CV" },
    description: {
      ru: "Все 19 согласных + все 21 гласные. 399 CV слогов без финалей.",
      en: "All 19 consonants + all 21 vowels. 399 CV syllables, no finals.",
    },
    allowFinal: false,
  },
  {
    id: 3,
    name: { ru: "Уровень 3: + Финали", en: "Level 3: + Finals" },
    description: {
      ru: "CV + CVC с одиночными финалями: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ.",
      en: "CV + CVC with single finals: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ.",
    },
    // Single finals only: ㄱ(1) ㄴ(4) ㄷ(7) ㄹ(8) ㅁ(16) ㅂ(17) ㅇ(21)
    allowedFinals: [1, 4, 7, 8, 16, 17, 21],
    allowFinal: true,
  },
  {
    id: 4,
    name: { ru: "Уровень 4: Все", en: "Level 4: All" },
    description: {
      ru: "Все типы слогов, включая CVCC с двойными финалями (ㄳ, ㄵ, ㄶ, ㄺ, ...).",
      en: "All syllable types, including CVCC with compound finals.",
    },
    // All 27 finals
    allowedFinals: Array.from({ length: 27 }, (_, i) => i + 1),
    allowFinal: true,
  },
];

export function getLevel(id: number): SyllableLevel | undefined {
  return LEVELS.find((l) => l.id === id);
}

// Auto-progression thresholds
export const AUTO_LEVEL_UP_ACCURACY = 0.8; // 80% over last 10 answers → go up
export const AUTO_LEVEL_DOWN_ACCURACY = 0.5; // <50% → go down
export const AUTO_EVAL_WINDOW = 10; // last 10 answers
