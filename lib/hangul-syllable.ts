// ============================================================================
// Hangul syllable utilities — Unicode decomposition / composition
// ============================================================================
//
// Hangul syllables live in Unicode block U+AC00..U+D7A3 (11,172 syllables).
// Each syllable = initial (choseong) + medial (jungseong) + final (jongseong).
//
// Formula:
//   syllableIndex = initial * 21 * 28 + medial * 28 + final
//   codePoint     = 0xAC00 + syllableIndex
//
// Where:
//   initial ∈ [0..18]  (19 modern initials)
//   medial  ∈ [0..20]  (21 modern medials)
//   final   ∈ [0..27]  (27 modern finals + 1 for "no final")
//
// final=0 means no final consonant (CV syllable).
// final>=1 means a CVC or CVCC syllable.

// ---------------------------------------------------------------------------
// Component tables
// ---------------------------------------------------------------------------

export interface SyllableComponent {
  /** Index in the Unicode table (0..18 for initial, 0..20 for medial, 0..27 for final). */
  index: number;
  /** The jamo character itself. */
  char: string;
  /** Revised Romanization of this component in initial/medial/final position. */
  /** For finals that are compound (like ㄳ = ㄱ+ㅅ), this is the RR. */
  romanization: string;
  /** Russian name (for hint display). */
  name: { ru: string; en: string };
}

// 19 modern initials (choseong) — same chars as basic+tense consonants
export const INITIALS: SyllableComponent[] = [
  { index: 0, char: "ㄱ", romanization: "g", name: { ru: "киёк", en: "giyeok" } },
  { index: 1, char: "ㄲ", romanization: "kk", name: { ru: "ссангиёк", en: "ssanggiyeok" } },
  { index: 2, char: "ㄴ", romanization: "n", name: { ru: "нин", en: "nieun" } },
  { index: 3, char: "ㄷ", romanization: "d", name: { ru: "тигыт", en: "digeut" } },
  { index: 4, char: "ㄸ", romanization: "tt", name: { ru: "ссантигыт", en: "ssangdigeut" } },
  { index: 5, char: "ㄹ", romanization: "r", name: { ru: "риыль", en: "rieul" } },
  { index: 6, char: "ㅁ", romanization: "m", name: { ru: "миым", en: "mieum" } },
  { index: 7, char: "ㅂ", romanization: "b", name: { ru: "пиып", en: "bieup" } },
  { index: 8, char: "ㅃ", romanization: "pp", name: { ru: "ссанпиып", en: "ssangbieup" } },
  { index: 9, char: "ㅅ", romanization: "s", name: { ru: "сиот", en: "siot" } },
  { index: 10, char: "ㅆ", romanization: "ss", name: { ru: "ссансиот", en: "ssangsiot" } },
  { index: 11, char: "ㅇ", romanization: "", name: { ru: "ын (немой)", en: "ieung (silent)" } },
  { index: 12, char: "ㅈ", romanization: "j", name: { ru: "чиыт", en: "jieut" } },
  { index: 13, char: "ㅉ", romanization: "jj", name: { ru: "ссанджиыт", en: "ssangjieut" } },
  { index: 14, char: "ㅊ", romanization: "ch", name: { ru: "чиыт (придых.)", en: "chieut" } },
  { index: 15, char: "ㅋ", romanization: "k", name: { ru: "хиыкх", en: "kieuk" } },
  { index: 16, char: "ㅌ", romanization: "t", name: { ru: "тиыт", en: "tieut" } },
  { index: 17, char: "ㅍ", romanization: "p", name: { ru: "пиып (придых.)", en: "pieup" } },
  { index: 18, char: "ㅎ", romanization: "h", name: { ru: "хиык", en: "hieuh" } },
];

// 21 modern medials (jungseong) — same chars as basic+diphthong vowels
export const MEDIALS: SyllableComponent[] = [
  { index: 0, char: "ㅏ", romanization: "a", name: { ru: "а", en: "a" } },
  { index: 1, char: "ㅐ", romanization: "ae", name: { ru: "э", en: "ae" } },
  { index: 2, char: "ㅑ", romanization: "ya", name: { ru: "я", en: "ya" } },
  { index: 3, char: "ㅒ", romanization: "yae", name: { ru: "йе", en: "yae" } },
  { index: 4, char: "ㅓ", romanization: "eo", name: { ru: "о (открытое)", en: "eo" } },
  { index: 5, char: "ㅔ", romanization: "e", name: { ru: "э", en: "e" } },
  { index: 6, char: "ㅕ", romanization: "yeo", name: { ru: "ё", en: "yeo" } },
  { index: 7, char: "ㅖ", romanization: "ye", name: { ru: "йе", en: "ye" } },
  { index: 8, char: "ㅗ", romanization: "o", name: { ru: "о", en: "o" } },
  { index: 9, char: "ㅘ", romanization: "wa", name: { ru: "ва", en: "wa" } },
  { index: 10, char: "ㅙ", romanization: "wae", name: { ru: "вэ", en: "wae" } },
  { index: 11, char: "ㅚ", romanization: "oe", name: { ru: "ве", en: "oe" } },
  { index: 12, char: "ㅛ", romanization: "yo", name: { ru: "ё", en: "yo" } },
  { index: 13, char: "ㅜ", romanization: "u", name: { ru: "у", en: "u" } },
  { index: 14, char: "ㅝ", romanization: "wo", name: { ru: "во", en: "wo" } },
  { index: 15, char: "ㅞ", romanization: "we", name: { ru: "ве", en: "we" } },
  { index: 16, char: "ㅟ", romanization: "wi", name: { ru: "ви", en: "wi" } },
  { index: 17, char: "ㅠ", romanization: "yu", name: { ru: "ю", en: "yu" } },
  { index: 18, char: "ㅡ", romanization: "eu", name: { ru: "ы", en: "eu" } },
  { index: 19, char: "ㅢ", romanization: "ui", name: { ru: "ыи", en: "ui" } },
  { index: 20, char: "ㅣ", romanization: "i", name: { ru: "и", en: "i" } },
];

// 27 modern finals (jongseong) — index 0 is reserved for "no final"
// (handled separately in code; this array starts at index 1)
// Note: 11 of these are compound (two consonants merged), e.g. ㄳ = ㄱ + ㅅ
export const FINALS: SyllableComponent[] = [
  // index 0 is "no final" — not in this array, handled in code
  { index: 1, char: "ㄱ", romanization: "k", name: { ru: "киёк", en: "giyeok" } },
  { index: 2, char: "ㄲ", romanization: "k", name: { ru: "ссангиёк", en: "ssanggiyeok" } },
  { index: 3, char: "ㄳ", romanization: "k", name: { ru: "киёк+сиот", en: "giyeok-siot" } },
  { index: 4, char: "ㄴ", romanization: "n", name: { ru: "нин", en: "nieun" } },
  { index: 5, char: "ㄵ", romanization: "n", name: { ru: "нин+чиыт", en: "nieun-jieut" } },
  { index: 6, char: "ㄶ", romanization: "n", name: { ru: "нин+хиык", en: "nieun-hieuh" } },
  { index: 7, char: "ㄷ", romanization: "t", name: { ru: "тигыт", en: "digeut" } },
  { index: 8, char: "ㄹ", romanization: "l", name: { ru: "риыль", en: "rieul" } },
  { index: 9, char: "ㄺ", romanization: "k", name: { ru: "риыль+киёк", en: "rieul-giyeok" } },
  { index: 10, char: "ㄻ", romanization: "m", name: { ru: "риыль+миым", en: "rieul-mieum" } },
  { index: 11, char: "ㄼ", romanization: "p", name: { ru: "риыль+пиып", en: "rieul-bieup" } },
  { index: 12, char: "ㄽ", romanization: "l", name: { ru: "риыль+сиот", en: "rieul-siot" } },
  { index: 13, char: "ㄾ", romanization: "t", name: { ru: "риыль+тиыт", en: "rieul-tieut" } },
  { index: 14, char: "ㄿ", romanization: "p", name: { ru: "риыль+пиып (придых.)", en: "rieul-pieup" } },
  { index: 15, char: "ㅀ", romanization: "l", name: { ru: "риыль+хиык", en: "rieul-hieuh" } },
  { index: 16, char: "ㅁ", romanization: "m", name: { ru: "миым", en: "mieum" } },
  { index: 17, char: "ㅂ", romanization: "p", name: { ru: "пиып", en: "bieup" } },
  { index: 18, char: "ㅄ", romanization: "p", name: { ru: "пиып+сиот", en: "bieup-siot" } },
  { index: 19, char: "ㅅ", romanization: "t", name: { ru: "сиот", en: "siot" } },
  { index: 20, char: "ㅆ", romanization: "t", name: { ru: "ссансиот", en: "ssangsiot" } },
  { index: 21, char: "ㅇ", romanization: "ng", name: { ru: "ын (нг)", en: "ieung (ng)" } },
  { index: 22, char: "ㅈ", romanization: "t", name: { ru: "чиыт", en: "jieut" } },
  { index: 23, char: "ㅊ", romanization: "t", name: { ru: "чиыт (придых.)", en: "chieut" } },
  { index: 24, char: "ㅋ", romanization: "k", name: { ru: "хиыкх", en: "kieuk" } },
  { index: 25, char: "ㅌ", romanization: "t", name: { ru: "тиыт", en: "tieut" } },
  { index: 26, char: "ㅍ", romanization: "p", name: { ru: "пиып (придых.)", en: "pieup" } },
  { index: 27, char: "ㅎ", romanization: "t", name: { ru: "хиык", en: "hieuh" } },
];

// ---------------------------------------------------------------------------
// Composition / decomposition
// ---------------------------------------------------------------------------

const SYLLABLE_BASE = 0xac00;
const JONG_COUNT = 28; // 0..27
const JUNG_COUNT = 21;

export interface DecomposedSyllable {
  syllable: string;
  initial: SyllableComponent;
  medial: SyllableComponent;
  /** null if CV syllable (no final). */
  final: SyllableComponent | null;
}

/** Decompose a single Hangul syllable character into its components. */
export function decomposeSyllable(syllable: string): DecomposedSyllable | null {
  if (syllable.length === 0) return null;
  const code = syllable.charCodeAt(0);
  const idx = code - SYLLABLE_BASE;
  if (idx < 0 || idx >= 11172) return null;

  const finalIdx = idx % JONG_COUNT;
  const medialIdx = Math.floor(idx / JONG_COUNT) % JUNG_COUNT;
  const initialIdx = Math.floor(idx / (JONG_COUNT * JUNG_COUNT));

  const initial = INITIALS[initialIdx];
  const medial = MEDIALS[medialIdx];
  const final = finalIdx === 0 ? null : FINALS[finalIdx - 1];

  return { syllable, initial, medial, final };
}

/** Compose a Hangul syllable from initial, medial, and optional final indices. */
export function composeSyllable(
  initialIdx: number,
  medialIdx: number,
  finalIdx: number = 0
): string {
  const idx = initialIdx * JUNG_COUNT * JONG_COUNT + medialIdx * JONG_COUNT + finalIdx;
  return String.fromCharCode(SYLLABLE_BASE + idx);
}

/**
 * Romanize a syllable using straightforward Revised Romanization rules.
 * Note: This does NOT handle complex phonological assimilation rules
 * (e.g., ㄱ+ㅎ → ㅋ, ㄴ+ㅈ → ㄴ+ㅊ), but works correctly for the vast majority
 * of syllables in isolation. For training purposes this is sufficient.
 */
export function romanizeSyllable(decomp: DecomposedSyllable): string {
  const initial = decomp.initial.romanization;
  const medial = decomp.medial.romanization;
  const final = decomp.final ? decomp.final.romanization : "";
  return initial + medial + final;
}

// ---------------------------------------------------------------------------
// Helpers for picking random syllables
// ---------------------------------------------------------------------------

/** Pick a random integer in [0, n). */
export function randInt(n: number): number {
  return Math.floor(Math.random() * n);
}

/**
 * Pick a random syllable with constraints:
 *   - initialIdx ∈ allowedInitials (or all 19 if undefined)
 *   - medialIdx ∈ allowedMedials (or all 21 if undefined)
 *   - finalIdx = 0 (CV) if allowFinal=false, else random from allowedFinals (or all 27)
 *
 * Returns the composed syllable string.
 */
export function pickRandomSyllable(opts?: {
  allowedInitials?: number[];
  allowedMedials?: number[];
  allowedFinals?: number[]; // does NOT include 0 (no final); pass [] or undefined to forbid finals entirely
  allowFinal: boolean;
}): string {
  const initialsPool = opts?.allowedInitials ?? INITIALS.map((c) => c.index);
  const medialsPool = opts?.allowedMedials ?? MEDIALS.map((c) => c.index);

  const initialIdx = initialsPool[randInt(initialsPool.length)];
  const medialIdx = medialsPool[randInt(medialsPool.length)];

  let finalIdx = 0;
  if (opts?.allowFinal) {
    const finalsPool = opts?.allowedFinals ?? FINALS.map((c) => c.index);
    if (finalsPool.length > 0 && Math.random() < 0.5) {
      finalIdx = finalsPool[randInt(finalsPool.length)];
    }
  }

  return composeSyllable(initialIdx, medialIdx, finalIdx);
}

/** Pick n distinct random syllables matching the given constraints. */
export function pickDistinctSyllables(
  n: number,
  opts?: Parameters<typeof pickRandomSyllable>[0]
): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  let attempts = 0;
  while (result.length < n && attempts < n * 20) {
    attempts++;
    const s = pickRandomSyllable(opts);
    if (!seen.has(s)) {
      seen.add(s);
      result.push(s);
    }
  }
  // Fallback: if we couldn't get enough distinct ones (very small pool), fill with any
  while (result.length < n) {
    result.push(pickRandomSyllable(opts));
  }
  return result;
}
