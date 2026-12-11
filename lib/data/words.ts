import { Word } from "../types";

/**
 * Basic vocabulary words used as examples for each grapheme.
 * Words are short, common, and pedagogically chosen — similar to "A for Apple".
 */
export const WORDS: Word[] = [
  // ㄱ
  { id: "gada", hangul: "가다", romanization: "gada", translations: { ru: "идти", en: "to go" }, graphemeId: "giyeok", level: "basic" },
  { id: "gimchi", hangul: "김치", romanization: "gimchi", translations: { ru: "кимчи", en: "kimchi" }, graphemeId: "giyeok", level: "basic" },
  // ㄴ
  { id: "namu", hangul: "나무", romanization: "namu", translations: { ru: "дерево", en: "tree" }, graphemeId: "nieun", level: "basic" },
  { id: "nara", hangul: "나라", romanization: "nara", translations: { ru: "страна", en: "country" }, graphemeId: "nieun", level: "basic" },
  // ㄷ
  { id: "dari", hangul: "다리", romanization: "dari", translations: { ru: "мост / нога", en: "bridge / leg" }, graphemeId: "digeut", level: "basic" },
  { id: "dosi", hangul: "도시", romanization: "dosi", translations: { ru: "город", en: "city" }, graphemeId: "digeut", level: "basic" },
  // ㄹ
  { id: "ramyeon", hangul: "라면", romanization: "ramyeon", translations: { ru: "рамён", en: "ramen (instant noodles)" }, graphemeId: "rieul", level: "basic" },
  { id: "radio", hangul: "라디오", romanization: "radio", translations: { ru: "радио", en: "radio" }, graphemeId: "rieul", level: "basic" },
  // ㅁ
  { id: "maeum", hangul: "마음", romanization: "maeum", translations: { ru: "душа, сердце", en: "heart, mind" }, graphemeId: "mieum", level: "basic" },
  { id: "mul", hangul: "물", romanization: "mul", translations: { ru: "вода", en: "water" }, graphemeId: "mieum", level: "basic" },
  // ㅂ
  { id: "bada", hangul: "바다", romanization: "bada", translations: { ru: "море", en: "sea" }, graphemeId: "bieup", level: "basic" },
  { id: "bap", hangul: "밥", romanization: "bap", translations: { ru: "рис, еда", en: "cooked rice, meal" }, graphemeId: "bieup", level: "basic" },
  // ㅅ
  { id: "sagwa", hangul: "사과", romanization: "sagwa", translations: { ru: "яблоко", en: "apple" }, graphemeId: "siot", level: "basic" },
  { id: "seoul", hangul: "서울", romanization: "seoul", translations: { ru: "Сеул", en: "Seoul" }, graphemeId: "siot", level: "basic" },
  // ㅇ
  { id: "ai", hangul: "아이", romanization: "ai", translations: { ru: "ребёнок", en: "child" }, graphemeId: "ieung", level: "basic" },
  { id: "eumak", hangul: "음악", romanization: "eumak", translations: { ru: "музыка", en: "music" }, graphemeId: "ieung", level: "basic" },
  // ㅈ
  { id: "jido", hangul: "지도", romanization: "jido", translations: { ru: "карта", en: "map" }, graphemeId: "jieut", level: "basic" },
  { id: "jip", hangul: "집", romanization: "jip", translations: { ru: "дом", en: "house" }, graphemeId: "jieut", level: "basic" },
  // ㅋ
  { id: "ki", hangul: "키", romanization: "ki", translations: { ru: "рост", en: "height" }, graphemeId: "kieuk", level: "basic" },
  { id: "keopi", hangul: "커피", romanization: "keopi", translations: { ru: "кофе", en: "coffee" }, graphemeId: "kieuk", level: "basic" },
  // ㅌ
  { id: "taeyang", hangul: "태양", romanization: "taeyang", translations: { ru: "солнце", en: "sun" }, graphemeId: "tieut", level: "basic" },
  { id: "te", hangul: "테", romanization: "te", translations: { ru: "столик, поднос", en: "table, tray" }, graphemeId: "tieut", level: "basic" },
  // ㅍ
  { id: "podo", hangul: "포도", romanization: "podo", translations: { ru: "виноград", en: "grape" }, graphemeId: "pieup", level: "basic" },
  { id: "pyeonji", hangul: "편지", romanization: "pyeonji", translations: { ru: "письмо", en: "letter" }, graphemeId: "pieup", level: "basic" },
  // ㅊ
  { id: "cha", hangul: "차", romanization: "cha", translations: { ru: "чай", en: "tea" }, graphemeId: "chieut", level: "basic" },
  { id: "chingu", hangul: "친구", romanization: "chingu", translations: { ru: "друг", en: "friend" }, graphemeId: "chieut", level: "basic" },
  // ㅎ
  { id: "haneul", hangul: "하늘", romanization: "haneul", translations: { ru: "небо", en: "sky" }, graphemeId: "hieuh", level: "basic" },
  { id: "haetbit", hangul: "햇빛", romanization: "haetbit", translations: { ru: "солнечный свет", en: "sunlight" }, graphemeId: "hieuh", level: "basic" },
  // Tense consonants (less common, fewer examples)
  { id: "kkot", hangul: "꽃", romanization: "kkot", translations: { ru: "цветок", en: "flower" }, graphemeId: "ssanggiyeok", level: "basic" },
  { id: "ttang", hangul: "땅", romanization: "ttang", translations: { ru: "земля", en: "ground" }, graphemeId: "ssangdigeut", level: "basic" },
  { id: "ppyo", hangul: "뾰", romanization: "ppyo", translations: { ru: "остриё", en: "point" }, graphemeId: "ssangbieup", level: "basic" },
  { id: "ssa", hangul: "싸", romanization: "ssa", translations: { ru: "дешёвый", en: "cheap" }, graphemeId: "ssangsiot", level: "basic" },
  { id: "jjim", hangul: "찜", romanization: "jjim", translations: { ru: "пареное блюдо", en: "steamed dish" }, graphemeId: "ssangjieut", level: "basic" },
  // Vowels
  { id: "a-i", hangul: "아이", romanization: "ai", translations: { ru: "ребёнок", en: "child" }, graphemeId: "a", level: "basic" },
  { id: "yagi", hangul: "야기", romanization: "yagi", translations: { ru: "рассказ (чаще 이야기)", en: "story (often 이야기)" }, graphemeId: "ya", level: "basic" },
  { id: "eodum", hangul: "어둠", romanization: "eodum", translations: { ru: "темнота", en: "darkness" }, graphemeId: "eo", level: "basic" },
  { id: "yeogi", hangul: "여기", romanization: "yeogi", translations: { ru: "здесь", en: "here" }, graphemeId: "yeo", level: "basic" },
  { id: "ori", hangul: "오리", romanization: "ori", translations: { ru: "утка", en: "duck" }, graphemeId: "o", level: "basic" },
  { id: "yori", hangul: "요리", romanization: "yori", translations: { ru: "блюдо, кулинария", en: "cooking, dish" }, graphemeId: "yo", level: "basic" },
  { id: "uri", hangul: "우리", romanization: "uri", translations: { ru: "мы, наш", en: "we, our" }, graphemeId: "u", level: "basic" },
  { id: "yusa", hangul: "유사", romanization: "yusa", translations: { ru: "история (часто 역사)", en: "history (often 역사)" }, graphemeId: "yu", level: "basic" },
  { id: "geudeul", hangul: "그들", romanization: "geudeul", translations: { ru: "они", en: "they" }, graphemeId: "eu", level: "basic" },
  { id: "il", hangul: "일", romanization: "il", translations: { ru: "один, работа, день", en: "one, work, day" }, graphemeId: "i", level: "basic" },
];

export function getWordById(id: string): Word | undefined {
  return WORDS.find((w) => w.id === id);
}

export function getWordsForGrapheme(graphemeId: string): Word[] {
  return WORDS.filter((w) => w.graphemeId === graphemeId);
}
