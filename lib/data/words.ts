import { Word, WordCategory } from "../types";

// ============================================================================
// Word categories — topical grouping for the dictionary and training filters
// ============================================================================

export interface CategoryMeta {
  id: WordCategory;
  ru: string;
  en: string;
  icon: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "food", ru: "Еда", en: "Food", icon: "🍚" },
  { id: "family", ru: "Семья", en: "Family", icon: "👨‍👩‍👧" },
  { id: "numbers", ru: "Числа", en: "Numbers", icon: "🔢" },
  { id: "nature", ru: "Природа", en: "Nature", icon: "🌳" },
  { id: "body", ru: "Тело", en: "Body", icon: "👤" },
  { id: "time", ru: "Время", en: "Time", icon: "🕐" },
  { id: "actions", ru: "Действия", en: "Actions", icon: "🏃" },
  { id: "pronouns", ru: "Местоимения", en: "Pronouns", icon: "👉" },
  { id: "adjectives", ru: "Прилагательные", en: "Adjectives", icon: "✨" },
  { id: "objects", ru: "Предметы", en: "Objects", icon: "📦" },
];

export function getCategoryMeta(id: WordCategory): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

// ============================================================================
// Vocabulary — ~180 common Korean words with Revised Romanization (2000)
// ============================================================================

export const WORDS: Word[] = [
  // --- Еда (food) ---
  { id: "gimchi", hangul: "김치", romanization: "gimchi", translations: { ru: "кимчи", en: "kimchi" }, graphemeId: "giyeok", level: "basic", category: "food" },
  { id: "bap", hangul: "밥", romanization: "bap", translations: { ru: "варёный рис, еда", en: "cooked rice, meal" }, graphemeId: "bieup", level: "basic", category: "food" },
  { id: "mul", hangul: "물", romanization: "mul", translations: { ru: "вода", en: "water" }, graphemeId: "mieum", level: "basic", category: "food" },
  { id: "keopi", hangul: "커피", romanization: "keopi", translations: { ru: "кофе", en: "coffee" }, graphemeId: "kieuk", level: "basic", category: "food" },
  { id: "sagwa", hangul: "사과", romanization: "sagwa", translations: { ru: "яблоко", en: "apple" }, graphemeId: "siot", level: "basic", category: "food" },
  { id: "podo", hangul: "포도", romanization: "podo", translations: { ru: "виноград", en: "grape" }, graphemeId: "pieup", level: "basic", category: "food" },
  { id: "cha", hangul: "차", romanization: "cha", translations: { ru: "чай", en: "tea" }, graphemeId: "chieut", level: "basic", category: "food" },
  { id: "ramyeon", hangul: "라면", romanization: "ramyeon", translations: { ru: "рамён", en: "ramen" }, graphemeId: "rieul", level: "basic", category: "food" },
  { id: "gwail", hangul: "과일", romanization: "gwail", translations: { ru: "фрукты", en: "fruit" }, graphemeId: "gieuk", level: "basic", category: "food" },
  { id: "gogi", hangul: "고기", romanization: "gogi", translations: { ru: "мясо", en: "meat" }, graphemeId: "giyeok", level: "basic", category: "food" },
  { id: "saengseon", hangul: "생선", romanization: "saengseon", translations: { ru: "рыба", en: "fish" }, graphemeId: "siot", level: "intermediate", category: "food" },
  { id: "ppang", hangul: "빵", romanization: "ppang", translations: { ru: "хлеб", en: "bread" }, graphemeId: "ssangbieup", level: "basic", category: "food" },
  { id: "uyu", hangul: "우유", romanization: "uyu", translations: { ru: "молоко", en: "milk" }, graphemeId: "ieung", level: "basic", category: "food" },
  { id: "gyeran", hangul: "계란", romanization: "gyeran", translations: { ru: "яйцо", en: "egg" }, graphemeId: "gieuk", level: "intermediate", category: "food" },
  { id: "yachae", hangul: "야채", romanization: "yachae", translations: { ru: "овощи", en: "vegetables" }, graphemeId: "ieung", level: "intermediate", category: "food" },
  { id: "gimbap", hangul: "김밥", romanization: "gimbap", translations: { ru: "кимбап", en: "gimbap (rice rolls)" }, graphemeId: "giyeok", level: "intermediate", category: "food" },
  { id: "tteok", hangul: "떡", romanization: "tteok", translations: { ru: "тток (рисовый пирог)", en: "rice cake" }, graphemeId: "ssangdigeut", level: "intermediate", category: "food" },
  { id: "gwaja", hangul: "과자", romanization: "gwaja", translations: { ru: "закуска, печенье", en: "snack, cookie" }, graphemeId: "gieuk", level: "intermediate", category: "food" },
  { id: "sul", hangul: "술", romanization: "sul", translations: { ru: "алкоголь", en: "alcohol" }, graphemeId: "siot", level: "basic", category: "food" },
  { id: "juseu", hangul: "주스", romanization: "juseu", translations: { ru: "сок", en: "juice" }, graphemeId: "jieut", level: "basic", category: "food" },
  { id: "ttalgi", hangul: "딸기", romanization: "ttalgi", translations: { ru: "клубника", en: "strawberry" }, graphemeId: "ssangdigeut", level: "intermediate", category: "food" },
  { id: "bae-fruit", hangul: "배", romanization: "bae", translations: { ru: "груша", en: "pear" }, graphemeId: "bieup", level: "basic", category: "food" },

  // --- Семья (family) ---
  { id: "eomma", hangul: "엄마", romanization: "eomma", translations: { ru: "мама", en: "mom" }, graphemeId: "ieung", level: "basic", category: "family" },
  { id: "appa", hangul: "아빠", romanization: "appa", translations: { ru: "папа", en: "dad" }, graphemeId: "ieung", level: "basic", category: "family" },
  { id: "hyeong", hangul: "형", romanization: "hyeong", translations: { ru: "старший брат (мужч.)", en: "older brother (m.)" }, graphemeId: "hieuh", level: "intermediate", category: "family" },
  { id: "oppa", hangul: "오빠", romanization: "oppa", translations: { ru: "старший брат (жен.)", en: "older brother (f.)" }, graphemeId: "ieung", level: "intermediate", category: "family" },
  { id: "nuna", hangul: "누나", romanization: "nuna", translations: { ru: "старшая сестра (мужч.)", en: "older sister (m.)" }, graphemeId: "nieun", level: "intermediate", category: "family" },
  { id: "eonni", hangul: "언니", romanization: "eonni", translations: { ru: "старшая сестра (жен.)", en: "older sister (f.)" }, graphemeId: "ieung", level: "intermediate", category: "family" },
  { id: "dongsaeng", hangul: "동생", romanization: "dongsaeng", translations: { ru: "младший брат/сестра", en: "younger sibling" }, graphemeId: "digeut", level: "intermediate", category: "family" },
  { id: "halmeoni", hangul: "할머니", romanization: "halmeoni", translations: { ru: "бабушка", en: "grandmother" }, graphemeId: "hieuh", level: "intermediate", category: "family" },
  { id: "harabeoji", hangul: "할아버지", romanization: "harabeoji", translations: { ru: "дедушка", en: "grandfather" }, graphemeId: "hieuh", level: "intermediate", category: "family" },
  { id: "abeoji", hangul: "아버지", romanization: "abeoji", translations: { ru: "отец", en: "father" }, graphemeId: "ieung", level: "intermediate", category: "family" },
  { id: "eomeoni", hangul: "어머니", romanization: "eomeoni", translations: { ru: "мать", en: "mother" }, graphemeId: "ieung", level: "intermediate", category: "family" },
  { id: "adeul", hangul: "아들", romanization: "adeul", translations: { ru: "сын", en: "son" }, graphemeId: "ieung", level: "intermediate", category: "family" },
  { id: "ttal-family", hangul: "딸", romanization: "ttal", translations: { ru: "дочь", en: "daughter" }, graphemeId: "ssangdigeut", level: "intermediate", category: "family" },
  { id: "gajok", hangul: "가족", romanization: "gajok", translations: { ru: "семья", en: "family" }, graphemeId: "giyeok", level: "basic", category: "family" },
  { id: "nampyeon", hangul: "남편", romanization: "nampyeon", translations: { ru: "муж", en: "husband" }, graphemeId: "nieun", level: "intermediate", category: "family" },
  { id: "anae", hangul: "아내", romanization: "anae", translations: { ru: "жена", en: "wife" }, graphemeId: "ieung", level: "intermediate", category: "family" },

  // --- Числа (numbers) ---
  { id: "hana", hangul: "하나", romanization: "hana", translations: { ru: "один", en: "one" }, graphemeId: "hieuh", level: "basic", category: "numbers" },
  { id: "dul", hangul: "둘", romanization: "dul", translations: { ru: "два", en: "two" }, graphemeId: "digeut", level: "basic", category: "numbers" },
  { id: "set", hangul: "셋", romanization: "set", translations: { ru: "три", en: "three" }, graphemeId: "siot", level: "basic", category: "numbers" },
  { id: "net", hangul: "넷", romanization: "net", translations: { ru: "четыре", en: "four" }, graphemeId: "nieun", level: "basic", category: "numbers" },
  { id: "daseot", hangul: "다섯", romanization: "daseot", translations: { ru: "пять", en: "five" }, graphemeId: "digeut", level: "basic", category: "numbers" },
  { id: "yeoseot", hangul: "여섯", romanization: "yeoseot", translations: { ru: "шесть", en: "six" }, graphemeId: "ieung", level: "basic", category: "numbers" },
  { id: "ilgop", hangul: "일곱", romanization: "ilgop", translations: { ru: "семь", en: "seven" }, graphemeId: "ieung", level: "intermediate", category: "numbers" },
  { id: "yeodeol", hangul: "여덟", romanization: "yeodeol", translations: { ru: "восемь", en: "eight" }, graphemeId: "ieung", level: "intermediate", category: "numbers" },
  { id: "ahop", hangul: "아홉", romanization: "ahop", translations: { ru: "девять", en: "nine" }, graphemeId: "ieung", level: "intermediate", category: "numbers" },
  { id: "yeol", hangul: "열", romanization: "yeol", translations: { ru: "десять", en: "ten" }, graphemeId: "ieung", level: "basic", category: "numbers" },
  { id: "baek", hangul: "백", romanization: "baek", translations: { ru: "сто", en: "hundred" }, graphemeId: "bieup", level: "intermediate", category: "numbers" },
  { id: "cheon", hangul: "천", romanization: "cheon", translations: { ru: "тысяча", en: "thousand" }, graphemeId: "chieut", level: "intermediate", category: "numbers" },
  { id: "man", hangul: "만", romanization: "man", translations: { ru: "десять тысяч", en: "ten thousand" }, graphemeId: "mieum", level: "intermediate", category: "numbers" },

  // --- Природа (nature) ---
  { id: "haneul", hangul: "하늘", romanization: "haneul", translations: { ru: "небо", en: "sky" }, graphemeId: "hieuh", level: "basic", category: "nature" },
  { id: "ttang", hangul: "땅", romanization: "ttang", translations: { ru: "земля", en: "ground" }, graphemeId: "ssangdigeut", level: "basic", category: "nature" },
  { id: "bada", hangul: "바다", romanization: "bada", translations: { ru: "море", en: "sea" }, graphemeId: "bieup", level: "basic", category: "nature" },
  { id: "san", hangul: "산", romanization: "san", translations: { ru: "гора", en: "mountain" }, graphemeId: "siot", level: "basic", category: "nature" },
  { id: "namu", hangul: "나무", romanization: "namu", translations: { ru: "дерево", en: "tree" }, graphemeId: "nieun", level: "basic", category: "nature" },
  { id: "kkot", hangul: "꽃", romanization: "kkot", translations: { ru: "цветок", en: "flower" }, graphemeId: "ssanggiyeok", level: "basic", category: "nature" },
  { id: "taeyang", hangul: "태양", romanization: "taeyang", translations: { ru: "солнце", en: "sun" }, graphemeId: "tieut", level: "basic", category: "nature" },
  { id: "dal", hangul: "달", romanization: "dal", translations: { ru: "луна, месяц", en: "moon" }, graphemeId: "digeut", level: "basic", category: "nature" },
  { id: "byeol", hangul: "별", romanization: "byeol", translations: { ru: "звезда", en: "star" }, graphemeId: "bieup", level: "basic", category: "nature" },
  { id: "bi", hangul: "비", romanization: "bi", translations: { ru: "дождь", en: "rain" }, graphemeId: "bieup", level: "basic", category: "nature" },
  { id: "nun-snow", hangul: "눈", romanization: "nun", translations: { ru: "снег", en: "snow" }, graphemeId: "nieun", level: "basic", category: "nature" },
  { id: "baram", hangul: "바람", romanization: "baram", translations: { ru: "ветер", en: "wind" }, graphemeId: "bieup", level: "intermediate", category: "nature" },
  { id: "gureum", hangul: "구름", romanization: "gureum", translations: { ru: "облако", en: "cloud" }, graphemeId: "gieuk", level: "intermediate", category: "nature" },
  { id: "gang", hangul: "강", romanization: "gang", translations: { ru: "река", en: "river" }, graphemeId: "giyeok", level: "intermediate", category: "nature" },
  { id: "sup", hangul: "숲", romanization: "sup", translations: { ru: "лес", en: "forest" }, graphemeId: "siot", level: "intermediate", category: "nature" },
  { id: "pul", hangul: "풀", romanization: "pul", translations: { ru: "трава", en: "grass" }, graphemeId: "pieup", level: "intermediate", category: "nature" },
  { id: "dol", hangul: "돌", romanization: "dol", translations: { ru: "камень", en: "stone" }, graphemeId: "digeut", level: "intermediate", category: "nature" },

  // --- Тело (body) ---
  { id: "meori", hangul: "머리", romanization: "meori", translations: { ru: "голова", en: "head" }, graphemeId: "mieum", level: "basic", category: "body" },
  { id: "nun-eye", hangul: "눈", romanization: "nun", translations: { ru: "глаз", en: "eye" }, graphemeId: "nieun", level: "basic", category: "body" },
  { id: "ko", hangul: "코", romanization: "ko", translations: { ru: "нос", en: "nose" }, graphemeId: "kieuk", level: "basic", category: "body" },
  { id: "ip", hangul: "입", romanization: "ip", translations: { ru: "рот", en: "mouth" }, graphemeId: "ieung", level: "basic", category: "body" },
  { id: "gwi", hangul: "귀", romanization: "gwi", translations: { ru: "ухо", en: "ear" }, graphemeId: "gieuk", level: "basic", category: "body" },
  { id: "son", hangul: "손", romanization: "son", translations: { ru: "рука", en: "hand" }, graphemeId: "siot", level: "basic", category: "body" },
  { id: "bal", hangul: "발", romanization: "bal", translations: { ru: "нога, ступня", en: "foot" }, graphemeId: "bieup", level: "basic", category: "body" },
  { id: "eolgul", hangul: "얼굴", romanization: "eolgul", translations: { ru: "лицо", en: "face" }, graphemeId: "ieung", level: "intermediate", category: "body" },
  { id: "i-tooth", hangul: "이", romanization: "i", translations: { ru: "зуб", en: "tooth" }, graphemeId: "i", level: "basic", category: "body" },
  { id: "hyeo", hangul: "혀", romanization: "hyeo", translations: { ru: "язык", en: "tongue" }, graphemeId: "hieuh", level: "intermediate", category: "body" },
  { id: "mok", hangul: "목", romanization: "mok", translations: { ru: "шея, горло", en: "neck, throat" }, graphemeId: "mieum", level: "basic", category: "body" },
  { id: "eokkae", hangul: "어깨", romanization: "eokkae", translations: { ru: "плечо", en: "shoulder" }, graphemeId: "ieung", level: "intermediate", category: "body" },
  { id: "gaseum", hangul: "가슴", romanization: "gaseum", translations: { ru: "грудь", en: "chest" }, graphemeId: "giyeok", level: "intermediate", category: "body" },
  { id: "bae-belly", hangul: "배", romanization: "bae", translations: { ru: "живот", en: "belly" }, graphemeId: "bieup", level: "basic", category: "body" },
  { id: "deung", hangul: "등", romanization: "deung", translations: { ru: "спина", en: "back" }, graphemeId: "digeut", level: "intermediate", category: "body" },
  { id: "songarak", hangul: "손가락", romanization: "son'garak", translations: { ru: "палец", en: "finger" }, graphemeId: "siot", level: "intermediate", category: "body" },
  { id: "simjang", hangul: "심장", romanization: "simjang", translations: { ru: "сердце", en: "heart" }, graphemeId: "siot", level: "intermediate", category: "body" },

  // --- Время (time) ---
  { id: "oneul", hangul: "오늘", romanization: "oneul", translations: { ru: "сегодня", en: "today" }, graphemeId: "ieung", level: "basic", category: "time" },
  { id: "naeil", hangul: "내일", romanization: "naeil", translations: { ru: "завтра", en: "tomorrow" }, graphemeId: "nieun", level: "basic", category: "time" },
  { id: "eoje", hangul: "어제", romanization: "eoje", translations: { ru: "вчера", en: "yesterday" }, graphemeId: "ieung", level: "basic", category: "time" },
  { id: "achim", hangul: "아침", romanization: "achim", translations: { ru: "утро", en: "morning" }, graphemeId: "ieung", level: "basic", category: "time" },
  { id: "jeomsim", hangul: "점심", romanization: "jeomsim", translations: { ru: "обед", en: "lunch" }, graphemeId: "jieut", level: "basic", category: "time" },
  { id: "jeonyeok", hangul: "저녁", romanization: "jeonyeok", translations: { ru: "вечер, ужин", en: "evening, dinner" }, graphemeId: "jieut", level: "intermediate", category: "time" },
  { id: "bam", hangul: "밤", romanization: "bam", translations: { ru: "ночь", en: "night" }, graphemeId: "bieup", level: "basic", category: "time" },
  { id: "nat", hangul: "낮", romanization: "nat", translations: { ru: "день", en: "daytime" }, graphemeId: "nieun", level: "basic", category: "time" },
  { id: "sigan", hangul: "시간", romanization: "sigan", translations: { ru: "время, час", en: "time, hour" }, graphemeId: "siot", level: "basic", category: "time" },
  { id: "bun", hangul: "분", romanization: "bun", translations: { ru: "минута", en: "minute" }, graphemeId: "bieup", level: "intermediate", category: "time" },
  { id: "cho", hangul: "초", romanization: "cho", translations: { ru: "секунда", en: "second" }, graphemeId: "chieut", level: "intermediate", category: "time" },
  { id: "ju", hangul: "주", romanization: "ju", translations: { ru: "неделя", en: "week" }, graphemeId: "jieut", level: "intermediate", category: "time" },
  { id: "wol", hangul: "월", romanization: "wol", translations: { ru: "месяц", en: "month" }, graphemeId: "mieum", level: "intermediate", category: "time" },
  { id: "hae-year", hangul: "해", romanization: "hae", translations: { ru: "год", en: "year" }, graphemeId: "hieuh", level: "basic", category: "time" },
  { id: "jigeum", hangul: "지금", romanization: "jigeum", translations: { ru: "сейчас", en: "now" }, graphemeId: "jieut", level: "basic", category: "time" },

  // --- Действия (actions) ---
  { id: "gada", hangul: "가다", romanization: "gada", translations: { ru: "идти", en: "to go" }, graphemeId: "giyeok", level: "basic", category: "actions" },
  { id: "oda", hangul: "오다", romanization: "oda", translations: { ru: "приходить", en: "to come" }, graphemeId: "ieung", level: "basic", category: "actions" },
  { id: "meokda", hangul: "먹다", romanization: "meokda", translations: { ru: "есть", en: "to eat" }, graphemeId: "mieum", level: "basic", category: "actions" },
  { id: "masida", hangul: "마시다", romanization: "masida", translations: { ru: "пить", en: "to drink" }, graphemeId: "mieum", level: "basic", category: "actions" },
  { id: "boda", hangul: "보다", romanization: "boda", translations: { ru: "видеть", en: "to see" }, graphemeId: "bieup", level: "basic", category: "actions" },
  { id: "deutda", hangul: "듣다", romanization: "deutda", translations: { ru: "слушать", en: "to listen" }, graphemeId: "digeut", level: "intermediate", category: "actions" },
  { id: "malhada", hangul: "말하다", romanization: "malhada", translations: { ru: "говорить", en: "to speak" }, graphemeId: "mieum", level: "intermediate", category: "actions" },
  { id: "sseuda", hangul: "쓰다", romanization: "sseuda", translations: { ru: "писать", en: "to write" }, graphemeId: "ssangsiot", level: "intermediate", category: "actions" },
  { id: "ikda", hangul: "읽다", romanization: "ikda", translations: { ru: "читать", en: "to read" }, graphemeId: "ieung", level: "intermediate", category: "actions" },
  { id: "sada", hangul: "사다", romanization: "sada", translations: { ru: "покупать", en: "to buy" }, graphemeId: "siot", level: "basic", category: "actions" },
  { id: "juda", hangul: "주다", romanization: "juda", translations: { ru: "давать", en: "to give" }, graphemeId: "jieut", level: "basic", category: "actions" },
  { id: "batda", hangul: "받다", romanization: "batda", translations: { ru: "получать", en: "to receive" }, graphemeId: "bieup", level: "intermediate", category: "actions" },
  { id: "anjda", hangul: "앉다", romanization: "anjda", translations: { ru: "сидеть", en: "to sit" }, graphemeId: "ieung", level: "intermediate", category: "actions" },
  { id: "seoda", hangul: "서다", romanization: "seoda", translations: { ru: "стоять", en: "to stand" }, graphemeId: "siot", level: "intermediate", category: "actions" },
  { id: "jada", hangul: "자다", romanization: "jada", translations: { ru: "спать", en: "to sleep" }, graphemeId: "jieut", level: "basic", category: "actions" },
  { id: "ireonada", hangul: "일어나다", romanization: "ireonada", translations: { ru: "вставать", en: "to get up" }, graphemeId: "ieung", level: "intermediate", category: "actions" },
  { id: "mannada", hangul: "만나다", romanization: "mannada", translations: { ru: "встречать", en: "to meet" }, graphemeId: "mieum", level: "intermediate", category: "actions" },
  { id: "saranghada", hangul: "사랑하다", romanization: "saranghada", translations: { ru: "любить", en: "to love" }, graphemeId: "siot", level: "intermediate", category: "actions" },
  { id: "joahada", hangul: "좋아하다", romanization: "joahada", translations: { ru: "нравиться", en: "to like" }, graphemeId: "jieut", level: "intermediate", category: "actions" },
  { id: "gongbuhada", hangul: "공부하다", romanization: "gongbuhada", translations: { ru: "учиться", en: "to study" }, graphemeId: "gieuk", level: "intermediate", category: "actions" },
  { id: "ilhada", hangul: "일하다", romanization: "ilhada", translations: { ru: "работать", en: "to work" }, graphemeId: "ieung", level: "intermediate", category: "actions" },
  { id: "nolda", hangul: "놀다", romanization: "nolda", translations: { ru: "играть", en: "to play" }, graphemeId: "nieun", level: "intermediate", category: "actions" },
  { id: "noraehada", hangul: "노래하다", romanization: "noraehada", translations: { ru: "петь", en: "to sing" }, graphemeId: "nieun", level: "intermediate", category: "actions" },
  { id: "chumchuda", hangul: "춤추다", romanization: "chumchuda", translations: { ru: "танцевать", en: "to dance" }, graphemeId: "chieut", level: "intermediate", category: "actions" },
  { id: "saenggakhada", hangul: "생각하다", romanization: "saenggakhada", translations: { ru: "думать", en: "to think" }, graphemeId: "siot", level: "intermediate", category: "actions" },

  // --- Местоимения (pronouns) ---
  { id: "na", hangul: "나", romanization: "na", translations: { ru: "я", en: "I" }, graphemeId: "nieun", level: "basic", category: "pronouns" },
  { id: "neo", hangul: "너", romanization: "neo", translations: { ru: "ты", en: "you" }, graphemeId: "nieun", level: "basic", category: "pronouns" },
  { id: "uri", hangul: "우리", romanization: "uri", translations: { ru: "мы, наш", en: "we, our" }, graphemeId: "ieung", level: "basic", category: "pronouns" },
  { id: "jeo", hangul: "저", romanization: "jeo", translations: { ru: "я (вежл.)", en: "I (polite)" }, graphemeId: "jieut", level: "intermediate", category: "pronouns" },
  { id: "geu", hangul: "그", romanization: "geu", translations: { ru: "он, этот", en: "he, this" }, graphemeId: "gieuk", level: "intermediate", category: "pronouns" },
  { id: "geunyeo", hangul: "그녀", romanization: "geunyeo", translations: { ru: "она", en: "she" }, graphemeId: "gieuk", level: "intermediate", category: "pronouns" },
  { id: "igeot", hangul: "이것", romanization: "igeot", translations: { ru: "это", en: "this" }, graphemeId: "ieung", level: "intermediate", category: "pronouns" },
  { id: "geugeot", hangul: "그것", romanization: "geugeot", translations: { ru: "то", en: "that" }, graphemeId: "gieuk", level: "intermediate", category: "pronouns" },
  { id: "jeogeot", hangul: "저것", romanization: "jeogeot", translations: { ru: "вон то", en: "that over there" }, graphemeId: "jieut", level: "intermediate", category: "pronouns" },
  { id: "nugu", hangul: "누구", romanization: "nugu", translations: { ru: "кто", en: "who" }, graphemeId: "nieun", level: "basic", category: "pronouns" },

  // --- Прилагательные (adjectives) ---
  { id: "jota", hangul: "좋다", romanization: "jota", translations: { ru: "хороший", en: "good" }, graphemeId: "jieut", level: "basic", category: "adjectives" },
  { id: "nappeuda", hangul: "나쁘다", romanization: "nappeuda", translations: { ru: "плохой", en: "bad" }, graphemeId: "nieun", level: "intermediate", category: "adjectives" },
  { id: "keuda", hangul: "크다", romanization: "keuda", translations: { ru: "большой", en: "big" }, graphemeId: "kieuk", level: "basic", category: "adjectives" },
  { id: "jakda", hangul: "작다", romanization: "jakda", translations: { ru: "маленький", en: "small" }, graphemeId: "jieut", level: "basic", category: "adjectives" },
  { id: "nopda", hangul: "높다", romanization: "nopda", translations: { ru: "высокий", en: "high" }, graphemeId: "nieun", level: "intermediate", category: "adjectives" },
  { id: "natda", hangul: "낮다", romanization: "natda", translations: { ru: "низкий", en: "low" }, graphemeId: "nieun", level: "intermediate", category: "adjectives" },
  { id: "gilda", hangul: "길다", romanization: "gilda", translations: { ru: "длинный", en: "long" }, graphemeId: "giyeok", level: "intermediate", category: "adjectives" },
  { id: "jjalda", hangul: "짧다", romanization: "jjalda", translations: { ru: "короткий", en: "short" }, graphemeId: "ssangjieut", level: "intermediate", category: "adjectives" },
  { id: "ppareuda", hangul: "빠르다", romanization: "ppareuda", translations: { ru: "быстрый", en: "fast" }, graphemeId: "ssangbieup", level: "intermediate", category: "adjectives" },
  { id: "neurida", hangul: "느리다", romanization: "neurida", translations: { ru: "медленный", en: "slow" }, graphemeId: "nieun", level: "intermediate", category: "adjectives" },
  { id: "swipda", hangul: "쉽다", romanization: "swipda", translations: { ru: "лёгкий, простой", en: "easy" }, graphemeId: "siot", level: "intermediate", category: "adjectives" },
  { id: "eoryeopda", hangul: "어렵다", romanization: "eoryeopda", translations: { ru: "трудный", en: "difficult" }, graphemeId: "ieung", level: "intermediate", category: "adjectives" },
  { id: "yeppeuda", hangul: "예쁘다", romanization: "yeppeuda", translations: { ru: "красивый", en: "pretty" }, graphemeId: "ieung", level: "intermediate", category: "adjectives" },
  { id: "masitda", hangul: "맛있다", romanization: "masitda", translations: { ru: "вкусный", en: "delicious" }, graphemeId: "mieum", level: "intermediate", category: "adjectives" },
  { id: "tteugeopda", hangul: "뜨겁다", romanization: "tteugeopda", translations: { ru: "горячий", en: "hot" }, graphemeId: "ssangdigeut", level: "intermediate", category: "adjectives" },
  { id: "chupta", hangul: "춥다", romanization: "chupta", translations: { ru: "холодный", en: "cold" }, graphemeId: "chieut", level: "intermediate", category: "adjectives" },

  // --- Предметы (objects) ---
  { id: "jip", hangul: "집", romanization: "jip", translations: { ru: "дом", en: "house" }, graphemeId: "jieut", level: "basic", category: "objects" },
  { id: "hakgyo", hangul: "학교", romanization: "hakgyo", translations: { ru: "школа", en: "school" }, graphemeId: "hieuh", level: "basic", category: "objects" },
  { id: "hoesa", hangul: "회사", romanization: "hoesa", translations: { ru: "компания", en: "company" }, graphemeId: "hieuh", level: "intermediate", category: "objects" },
  { id: "cha-car", hangul: "차", romanization: "cha", translations: { ru: "машина", en: "car" }, graphemeId: "chieut", level: "basic", category: "objects" },
  { id: "chaek", hangul: "책", romanization: "chaek", translations: { ru: "книга", en: "book" }, graphemeId: "chieut", level: "basic", category: "objects" },
  { id: "yeonpil", hangul: "연필", romanization: "yeonpil", translations: { ru: "карандаш", en: "pencil" }, graphemeId: "ieung", level: "intermediate", category: "objects" },
  { id: "pen", hangul: "펜", romanization: "pen", translations: { ru: "ручка", en: "pen" }, graphemeId: "pieup", level: "basic", category: "objects" },
  { id: "uija", hangul: "의자", romanization: "uija", translations: { ru: "стул", en: "chair" }, graphemeId: "ieung", level: "intermediate", category: "objects" },
  { id: "takja", hangul: "탁자", romanization: "takja", translations: { ru: "стол", en: "table" }, graphemeId: "tieut", level: "intermediate", category: "objects" },
  { id: "chimdae", hangul: "침대", romanization: "chimdae", translations: { ru: "кровать", en: "bed" }, graphemeId: "chieut", level: "intermediate", category: "objects" },
  { id: "mun", hangul: "문", romanization: "mun", translations: { ru: "дверь", en: "door" }, graphemeId: "mieum", level: "basic", category: "objects" },
  { id: "changmun", hangul: "창문", romanization: "changmun", translations: { ru: "окно", en: "window" }, graphemeId: "chieut", level: "intermediate", category: "objects" },
  { id: "jeonhwa", hangul: "전화", romanization: "jeonhwa", translations: { ru: "телефон", en: "phone" }, graphemeId: "jieut", level: "basic", category: "objects" },
  { id: "keompyuteo", hangul: "컴퓨터", romanization: "keompyuteo", translations: { ru: "компьютер", en: "computer" }, graphemeId: "kieuk", level: "intermediate", category: "objects" },
  { id: "sigye", hangul: "시계", romanization: "sigye", translations: { ru: "часы", en: "clock" }, graphemeId: "siot", level: "intermediate", category: "objects" },
  { id: "ot", hangul: "옷", romanization: "ot", translations: { ru: "одежда", en: "clothes" }, graphemeId: "ieung", level: "basic", category: "objects" },
  { id: "sinbal", hangul: "신발", romanization: "sinbal", translations: { ru: "обувь", en: "shoes" }, graphemeId: "siot", level: "intermediate", category: "objects" },
  { id: "gabang", hangul: "가방", romanization: "gabang", translations: { ru: "сумка", en: "bag" }, graphemeId: "giyeok", level: "basic", category: "objects" },
  { id: "don", hangul: "돈", romanization: "don", translations: { ru: "деньги", en: "money" }, graphemeId: "digeut", level: "basic", category: "objects" },
  { id: "yeolsoe", hangul: "열쇠", romanization: "yeolsoe", translations: { ru: "ключ", en: "key" }, graphemeId: "ieung", level: "intermediate", category: "objects" },
  { id: "usan", hangul: "우산", romanization: "usan", translations: { ru: "зонт", en: "umbrella" }, graphemeId: "ieung", level: "intermediate", category: "objects" },
  { id: "bang", hangul: "방", romanization: "bang", translations: { ru: "комната", en: "room" }, graphemeId: "bieup", level: "basic", category: "objects" },
  { id: "jido", hangul: "지도", romanization: "jido", translations: { ru: "карта", en: "map" }, graphemeId: "jieut", level: "basic", category: "objects" },
  { id: "eumak", hangul: "음악", romanization: "eumak", translations: { ru: "музыка", en: "music" }, graphemeId: "ieung", level: "intermediate", category: "objects" },
  { id: "geulim", hangul: "그림", romanization: "geurim", translations: { ru: "картина, рисунок", en: "picture" }, graphemeId: "gieuk", level: "intermediate", category: "objects" },
  { id: "geoul", hangul: "거울", romanization: "geoul", translations: { ru: "зеркало", en: "mirror" }, graphemeId: "gieuk", level: "intermediate", category: "objects" },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function getWordById(id: string): Word | undefined {
  return WORDS.find((w) => w.id === id);
}

export function getWordsForGrapheme(graphemeId: string): Word[] {
  return WORDS.filter((w) => w.graphemeId === graphemeId);
}

export function getWordsForCategory(category: WordCategory): Word[] {
  return WORDS.filter((w) => w.category === category);
}

export function getWordsCountByCategory(): Record<WordCategory, number> {
  const counts = {} as Record<WordCategory, number>;
  for (const cat of CATEGORIES) {
    counts[cat.id] = WORDS.filter((w) => w.category === cat.id).length;
  }
  return counts;
}
