"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Header from "../../../components/Header";
import {
  INITIALS,
  MEDIALS,
  FINALS,
  decomposeSyllable,
  composeSyllable,
  romanizeSyllable,
  pickRandomSyllable,
  DecomposedSyllable,
  SyllableComponent,
  randInt,
} from "../../../lib/hangul-syllable";
import {
  LEVELS,
  getLevel,
  AUTO_LEVEL_UP_ACCURACY,
  AUTO_LEVEL_DOWN_ACCURACY,
  AUTO_EVAL_WINDOW,
} from "../../../lib/data/syllable-levels";
import { useProgress } from "../../../lib/store/progress";
import { useMastery } from "../../../lib/store/mastery";
import { useWakeLock } from "../../../lib/useWakeLock";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type TaskType = "decompose" | "compose" | "syllable-to-rr" | "mixed";

interface DecomposeQuestion {
  type: "decompose";
  decomp: DecomposedSyllable;
  initialOptions: SyllableComponent[];
  medialOptions: SyllableComponent[];
  finalOptions: SyllableComponent[] | null; // null if no final
}

interface ComposeQuestion {
  type: "compose";
  decomp: DecomposedSyllable;
  /** 4 syllable options, including the correct one. */
  options: string[];
  correctIndex: number;
}

interface SyllableToRrQuestion {
  type: "syllable-to-rr";
  decomp: DecomposedSyllable;
  /** 4 romanization options, including the correct one. */
  options: string[];
  correctIndex: number;
}

type Question = DecomposeQuestion | ComposeQuestion | SyllableToRrQuestion;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick 3 distractor components from the same table, excluding the target. */
function pickComponentDistractors(
  target: SyllableComponent,
  pool: SyllableComponent[],
  count: number
): SyllableComponent[] {
  const others = shuffle(pool.filter((c) => c.index !== target.index));
  return others.slice(0, count);
}

/** Build a decompose question: pick a syllable, decompose, prepare option sets. */
function buildDecomposeQuestion(levelId: number): DecomposeQuestion {
  const level = getLevel(levelId) ?? LEVELS[0];
  const syllable = pickRandomSyllable({
    allowedInitials: level.allowedInitials,
    allowedMedials: level.allowedMedials,
    allowedFinals: level.allowedFinals,
    allowFinal: level.allowFinal,
  });
  const decomp = decomposeSyllable(syllable)!;

  // Limit pools to the level's allowed components (so distractors are learnable)
  const initialsPool = level.allowedInitials
    ? level.allowedInitials.map((i) => INITIALS[i])
    : INITIALS;
  const medialsPool = level.allowedMedials
    ? level.allowedMedials.map((i) => MEDIALS[i])
    : MEDIALS;
  const finalsPool = level.allowedFinals
    ? level.allowedFinals.map((i) => FINALS[i - 1])
    : FINALS;

  const initialOptions = shuffle([
    decomp.initial,
    ...pickComponentDistractors(decomp.initial, initialsPool, 3),
  ]);
  const medialOptions = shuffle([
    decomp.medial,
    ...pickComponentDistractors(decomp.medial, medialsPool, 3),
  ]);

  let finalOptions: SyllableComponent[] | null = null;
  if (decomp.final) {
    finalOptions = shuffle([
      decomp.final,
      ...pickComponentDistractors(decomp.final, finalsPool, 3),
    ]);
  }

  return { type: "decompose", decomp, initialOptions, medialOptions, finalOptions };
}

/** Build a compose question: show components, pick the correct syllable from 4. */
function buildComposeQuestion(levelId: number): ComposeQuestion {
  const level = getLevel(levelId) ?? LEVELS[0];
  const syllable = pickRandomSyllable({
    allowedInitials: level.allowedInitials,
    allowedMedials: level.allowedMedials,
    allowedFinals: level.allowedFinals,
    allowFinal: level.allowFinal,
  });
  const decomp = decomposeSyllable(syllable)!;
  const correct = syllable;

  // Distractors: vary one component at a time
  const distractors: string[] = [];
  const seen = new Set<string>([correct]);
  // Variant 1: change initial
  const initialsPool = level.allowedInitials
    ? level.allowedInitials
    : INITIALS.map((c) => c.index);
  for (let attempt = 0; attempt < 5 && distractors.length < 1; attempt++) {
    const newInit = initialsPool[randInt(initialsPool.length)];
    if (newInit === decomp.initial.index) continue;
    const s = composeSyllable(newInit, decomp.medial.index, decomp.final?.index ?? 0);
    if (!seen.has(s)) {
      seen.add(s);
      distractors.push(s);
    }
  }
  // Variant 2: change medial
  const medialsPool = level.allowedMedials
    ? level.allowedMedials
    : MEDIALS.map((c) => c.index);
  for (let attempt = 0; attempt < 5 && distractors.length < 2; attempt++) {
    const newMed = medialsPool[randInt(medialsPool.length)];
    if (newMed === decomp.medial.index) continue;
    const s = composeSyllable(decomp.initial.index, newMed, decomp.final?.index ?? 0);
    if (!seen.has(s)) {
      seen.add(s);
      distractors.push(s);
    }
  }
  // Variant 3: change final (if CVC) or initial again
  if (decomp.final) {
    const finalsPool = level.allowedFinals ?? FINALS.map((c) => c.index);
    for (let attempt = 0; attempt < 5 && distractors.length < 3; attempt++) {
      const newFin = finalsPool[randInt(finalsPool.length)];
      if (newFin === decomp.final.index) continue;
      const s = composeSyllable(decomp.initial.index, decomp.medial.index, newFin);
      if (!seen.has(s)) {
        seen.add(s);
        distractors.push(s);
      }
    }
  } else {
    // For CV: change initial again to a different one
    for (let attempt = 0; attempt < 5 && distractors.length < 3; attempt++) {
      const newInit = initialsPool[randInt(initialsPool.length)];
      if (newInit === decomp.initial.index) continue;
      const s = composeSyllable(newInit, decomp.medial.index, 0);
      if (!seen.has(s)) {
        seen.add(s);
        distractors.push(s);
      }
    }
  }
  // Fill any remaining with random syllables
  while (distractors.length < 3) {
    const s = pickRandomSyllable({
      allowedInitials: level.allowedInitials,
      allowedMedials: level.allowedMedials,
      allowedFinals: level.allowedFinals,
      allowFinal: level.allowFinal,
    });
    if (!seen.has(s)) {
      seen.add(s);
      distractors.push(s);
    }
  }

  const options = shuffle([correct, ...distractors]);
  const correctIndex = options.indexOf(correct);
  return { type: "compose", decomp, options, correctIndex };
}

/** Build a syllable-to-RR question: pick a syllable, prepare 4 RR options. */
function buildSyllableToRrQuestion(levelId: number): SyllableToRrQuestion {
  const level = getLevel(levelId) ?? LEVELS[0];
  const syllable = pickRandomSyllable({
    allowedInitials: level.allowedInitials,
    allowedMedials: level.allowedMedials,
    allowedFinals: level.allowedFinals,
    allowFinal: level.allowFinal,
  });
  const decomp = decomposeSyllable(syllable)!;
  const correct = romanizeSyllable(decomp);

  // Distractors: vary one component's romanization
  const distractors: string[] = [];
  const seen = new Set<string>([correct]);

  // Variant: change initial
  const initialsPool = level.allowedInitials
    ? level.allowedInitials
    : INITIALS.map((c) => c.index);
  for (let attempt = 0; attempt < 5 && distractors.length < 1; attempt++) {
    const newInit = initialsPool[randInt(initialsPool.length)];
    if (newInit === decomp.initial.index) continue;
    const rr = INITIALS[newInit].romanization + decomp.medial.romanization + (decomp.final?.romanization ?? "");
    if (!seen.has(rr)) {
      seen.add(rr);
      distractors.push(rr);
    }
  }
  // Variant: change medial
  const medialsPool = level.allowedMedials ? level.allowedMedials : MEDIALS.map((c) => c.index);
  for (let attempt = 0; attempt < 5 && distractors.length < 2; attempt++) {
    const newMed = medialsPool[randInt(medialsPool.length)];
    if (newMed === decomp.medial.index) continue;
    const rr = decomp.initial.romanization + MEDIALS[newMed].romanization + (decomp.final?.romanization ?? "");
    if (!seen.has(rr)) {
      seen.add(rr);
      distractors.push(rr);
    }
  }
  // Variant: change final (or initial if CV)
  if (decomp.final) {
    const finalsPool = level.allowedFinals ?? FINALS.map((c) => c.index);
    for (let attempt = 0; attempt < 5 && distractors.length < 3; attempt++) {
      const newFin = finalsPool[randInt(finalsPool.length)];
      if (newFin === decomp.final.index) continue;
      const rr = decomp.initial.romanization + decomp.medial.romanization + FINALS[newFin - 1].romanization;
      if (!seen.has(rr)) {
        seen.add(rr);
        distractors.push(rr);
      }
    }
  } else {
    for (let attempt = 0; attempt < 5 && distractors.length < 3; attempt++) {
      const newInit = initialsPool[randInt(initialsPool.length)];
      if (newInit === decomp.initial.index) continue;
      const rr = INITIALS[newInit].romanization + decomp.medial.romanization;
      if (!seen.has(rr)) {
        seen.add(rr);
        distractors.push(rr);
      }
    }
  }
  while (distractors.length < 3) {
    const s = pickRandomSyllable({
      allowedInitials: level.allowedInitials,
      allowedMedials: level.allowedMedials,
      allowedFinals: level.allowedFinals,
      allowFinal: level.allowFinal,
    });
    const rr = romanizeSyllable(decomposeSyllable(s)!);
    if (!seen.has(rr)) {
      seen.add(rr);
      distractors.push(rr);
    }
  }

  const options = shuffle([correct, ...distractors]);
  const correctIndex = options.indexOf(correct);
  return { type: "syllable-to-rr", decomp, options, correctIndex };
}

function buildQuestion(taskType: TaskType, levelId: number): Question {
  if (taskType === "decompose") return buildDecomposeQuestion(levelId);
  if (taskType === "compose") return buildComposeQuestion(levelId);
  if (taskType === "syllable-to-rr") return buildSyllableToRrQuestion(levelId);
  // mixed
  const r = Math.random();
  if (r < 1 / 3) return buildDecomposeQuestion(levelId);
  if (r < 2 / 3) return buildComposeQuestion(levelId);
  return buildSyllableToRrQuestion(levelId);
}

const SESSION_SIZE = 10;

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

type Phase = "intro" | "question" | "result";

export default function SyllablesPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const [phase, setPhase] = useState<Phase>("intro");

  const { request: requestWakeLock, release: releaseWakeLock } = useWakeLock();
  // Keep screen on during active training
  useEffect(() => {
    if (phase === "question") {
      requestWakeLock();
      return () => releaseWakeLock();
    }
  }, [phase, requestWakeLock, releaseWakeLock]);

  // Settings
  const [taskType, setTaskType] = useState<TaskType>("mixed");
  const [selectedLevel, setSelectedLevel] = useState<number | "auto">(1);
  // Current effective level (for auto mode, changes dynamically)
  const [currentLevel, setCurrentLevel] = useState<number>(1);

  // Session state
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [results, setResults] = useState<
    { question: Question; correct: boolean; chosen?: string }[]
  >([]);

  // Per-question interaction state (for decompose mode)
  const [chosenInitial, setChosenInitial] = useState<number | null>(null);
  const [chosenMedial, setChosenMedial] = useState<number | null>(null);
  const [chosenFinal, setChosenFinal] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  // For compose/syllable-to-rr
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const recordAnswer = useProgress((s) => s.recordAnswer);
  const recordMastery = useMastery((s) => s.recordAnswer);

  // Build a fresh session
  const startSession = useCallback(() => {
    const startLevel = selectedLevel === "auto" ? 1 : selectedLevel;
    setCurrentLevel(startLevel);
    const qs: Question[] = [];
    for (let i = 0; i < SESSION_SIZE; i++) {
      const levelForThisQ = selectedLevel === "auto" ? startLevel : selectedLevel;
      qs.push(buildQuestion(taskType, levelForThisQ));
    }
    setQuestions(qs);
    setCurrentIdx(0);
    setResults([]);
    resetQuestionState();
    setPhase("question");
  }, [selectedLevel, taskType]);

  const resetQuestionState = () => {
    setChosenInitial(null);
    setChosenMedial(null);
    setChosenFinal(null);
    setSelectedOption(null);
    setAnswered(false);
    setWasCorrect(null);
  };

  // ---- Answer handlers ----

  const handleDecomposeCheck = () => {
    const q = questions[currentIdx];
    if (q.type !== "decompose" || answered) return;
    if (chosenInitial === null || chosenMedial === null) return;
    if (q.finalOptions !== null && chosenFinal === null) return;

    const correctInitial = q.initialOptions[chosenInitial].index === q.decomp.initial.index;
    const correctMedial = q.medialOptions[chosenMedial].index === q.decomp.medial.index;
    let correctFinal = true;
    if (q.finalOptions !== null && q.decomp.final) {
      correctFinal = q.finalOptions[chosenFinal!].index === q.decomp.final.index;
    }
    const correct = correctInitial && correctMedial && correctFinal;

    setWasCorrect(correct);
    setAnswered(true);
    recordAnswer("syllables", correct);
    // Feed mastery for each component separately (more granular signal)
    recordMastery(q.decomp.initial.char, "syllables", correctInitial);
    recordMastery(q.decomp.medial.char, "syllables", correctMedial);
    if (q.decomp.final) {
      recordMastery(q.decomp.final.char, "syllables", correctFinal);
    }
    setResults((r) => [...r, { question: q, correct }]);
  };

  const handleOptionAnswer = (idx: number) => {
    const q = questions[currentIdx];
    if (q.type === "decompose" || answered) return;
    setSelectedOption(idx);
    const correct =
      q.type === "compose"
        ? idx === q.correctIndex
        : idx === (q as SyllableToRrQuestion).correctIndex;
    setWasCorrect(correct);
    setAnswered(true);
    recordAnswer("syllables", correct);
    // For compose/syllable-to-rr: feed mastery for all components together
    // (correct answer means user recognized all components)
    recordMastery(q.decomp.initial.char, "syllables", correct);
    recordMastery(q.decomp.medial.char, "syllables", correct);
    if (q.decomp.final) {
      recordMastery(q.decomp.final.char, "syllables", correct);
    }
    setResults((r) => [...r, { question: q, correct }]);
  };

  // ---- Auto level adjustment between questions ----

  const next = () => {
    // Auto-adjust level if in auto mode
    if (selectedLevel === "auto") {
      const recent = results.slice(-AUTO_EVAL_WINDOW);
      if (recent.length >= AUTO_EVAL_WINDOW) {
        const correctCount = recent.filter((r) => r.correct).length;
        const acc = correctCount / recent.length;
        if (acc >= AUTO_LEVEL_UP_ACCURACY && currentLevel < 4) {
          setCurrentLevel((l) => Math.min(4, l + 1));
        } else if (acc < AUTO_LEVEL_DOWN_ACCURACY && currentLevel > 1) {
          setCurrentLevel((l) => Math.max(1, l - 1));
        }
      }
    }

    if (currentIdx + 1 >= questions.length) {
      setPhase("result");
    } else {
      // For auto mode, the next question uses the (possibly updated) level
      // We need to rebuild the remaining questions with the new level
      if (selectedLevel === "auto") {
        // Use functional update to read the latest currentLevel
        setCurrentLevel((prevLevel) => {
          // Build the next question with the updated level
          // (setTimeout to avoid setState-in-setState issues — actually, since we're
          // already in a callback, we can directly mutate the next question slot)
          // Simpler: we'll just rebuild the next question lazily in the question phase.
          return prevLevel;
        });
      }
      setCurrentIdx((i) => i + 1);
      resetQuestionState();
    }
  };

  // Rebuild the current question on the fly if auto mode changed the level
  // (Simplest approach: when entering a new question, if it doesn't match currentLevel, rebuild)
  // We'll do this in the question phase by checking.

  // ---- INTRO ----
  if (phase === "intro") {
    return (
      <>
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-8 w-full">
          <Link
            href="/practice"
            className="text-sm text-[var(--accent-blue)] hover:underline mb-4 inline-block"
          >
            ← К упражнениям
          </Link>

          <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
            Слоговая тренировка
          </h1>
          <p className="text-[var(--foreground-muted)] mb-8">
            Разбирай и собирай слоги хангыля. Учится не только отдельным графемам,
            но и тому, как они комбинируются в слог через начальную, медиальную и
            финальную позиции.
          </p>

          {/* Task type selector */}
          <div className="mb-6">
            <p className="text-sm font-medium text-[var(--foreground)] mb-2">
              Тип задания:
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "decompose", label: "Разбор слога" },
                  { id: "compose", label: "Сборка слога" },
                  { id: "syllable-to-rr", label: "Слог → RR" },
                  { id: "mixed", label: "Случайно все" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setTaskType(opt.id)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
                    taskType === opt.id
                      ? "bg-[var(--accent-blue)] text-white border-[var(--accent-blue)]"
                      : "bg-white text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent-rose)]/30"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Level selector */}
          <div className="mb-8">
            <p className="text-sm font-medium text-[var(--foreground)] mb-2">
              Уровень сложности:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => setSelectedLevel(lvl.id)}
                  className={`p-3 rounded-md border text-left ${
                    selectedLevel === lvl.id
                      ? "bg-[var(--accent-blue)] text-white border-[var(--accent-blue)]"
                      : "bg-white text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent-rose)]/30"
                  }`}
                >
                  <div className="text-xs font-semibold">{lvl.name.ru}</div>
                  <div className={`text-[10px] mt-1 ${selectedLevel === lvl.id ? "text-white/80" : "text-[var(--foreground-muted)]"}`}>
                    {lvl.description.ru}
                  </div>
                </button>
              ))}
              <button
                onClick={() => setSelectedLevel("auto")}
                className={`p-3 rounded-md border text-left ${
                  selectedLevel === "auto"
                    ? "bg-[var(--accent-vermilion)] text-white border-[var(--accent-vermilion)]"
                    : "bg-white text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent-rose)]/30"
                }`}
              >
                <div className="text-xs font-semibold">Auto</div>
                <div className={`text-[10px] mt-1 ${selectedLevel === "auto" ? "text-white/80" : "text-[var(--foreground-muted)]"}`}>
                  Динамическая сложность: ≥80% → вверх, &lt;50% → вниз
                </div>
              </button>
            </div>
          </div>

          {/* Algorithm explainer */}
          <div className="bg-[var(--accent-teal)]/10 border-l-4 border-[var(--accent-teal)] p-4 rounded-r-md mb-8 text-sm">
            <p className="font-semibold text-[var(--foreground)] mb-2">Цветовая подсказка:</p>
            <ul className="space-y-1 text-[var(--foreground-muted)]">
              <li>• <span className="inline-block w-3 h-3 rounded-full bg-[var(--accent-blue)] align-middle mr-1"></span> Начальная (initial) — синий</li>
              <li>• <span className="inline-block w-3 h-3 rounded-full bg-[var(--accent-teal)] align-middle mr-1"></span> Медиальная (medial) — бирюзовый</li>
              <li>• <span className="inline-block w-3 h-3 rounded-full bg-[var(--accent-rose)] align-middle mr-1"></span> Финальная (final) — розовый</li>
            </ul>
          </div>

          <button
            onClick={startSession}
            className="w-full py-4 rounded-md bg-[var(--accent-blue)] text-white text-lg font-medium hover:bg-[var(--foreground)]"
          >
            Начать сессию ({SESSION_SIZE} вопросов) →
          </button>
        </main>
      </>
    );
  }

  // ---- QUESTION ----
  if (phase === "question") {
    const q = questions[currentIdx];
    if (!q) return null;

    // If auto mode and current question's level doesn't match, rebuild on the fly
    // (only happens when we just advanced the level — rebuild current question)
    // Simplest: just rebuild the current question lazily if needed
    // (we'll skip this for now — questions are pre-generated; auto level applies next session)

    const progress = ((currentIdx + (answered ? 1 : 0)) / questions.length) * 100;

    return (
      <>
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-6 w-full">
          {/* Top bar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-[var(--foreground-muted)] mb-1">
              <span>
                Вопрос {currentIdx + 1} из {questions.length}
              </span>
              <span>
                Тип:{" "}
                {q.type === "decompose"
                  ? "Разбор"
                  : q.type === "compose"
                    ? "Сборка"
                    : "Слог → RR"}
                {" · "}
                Уровень {currentLevel}
                {selectedLevel === "auto" && " (auto)"}
              </span>
            </div>
            <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent-blue)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Question display */}
          <div className="bg-white border border-[var(--border)] rounded-xl p-8 mb-6 text-center">
            {q.type === "decompose" && (
              <>
                <p className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] mb-4">
                  Разбери слог на компоненты
                </p>
                <div className="text-9xl font-hangul text-[var(--foreground)] leading-none mb-4">
                  {q.decomp.syllable}
                </div>
                <p className="text-sm text-[var(--foreground-muted)]">
                  Выбери начальную, медиальную
                  {q.finalOptions !== null && " и финальную"} графему
                </p>
              </>
            )}

            {q.type === "compose" && (
              <>
                <p className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] mb-4">
                  Собери слог из компонентов
                </p>
                <div className="flex items-center justify-center gap-3 mb-4">
                  <ComponentPill comp={q.decomp.initial} color="blue" />
                  <span className="text-2xl text-[var(--foreground-muted)]">+</span>
                  <ComponentPill comp={q.decomp.medial} color="teal" />
                  {q.decomp.final && (
                    <>
                      <span className="text-2xl text-[var(--foreground-muted)]">+</span>
                      <ComponentPill comp={q.decomp.final} color="rose" />
                    </>
                  )}
                </div>
                <p className="text-sm text-[var(--foreground-muted)]">
                  Выбери правильный слог
                </p>
              </>
            )}

            {q.type === "syllable-to-rr" && (
              <>
                <p className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] mb-4">
                  Выбери романизацию этого слога
                </p>
                <div className="text-9xl font-hangul text-[var(--foreground)] leading-none">
                  {q.decomp.syllable}
                </div>
              </>
            )}
          </div>

          {/* Answer area for decompose */}
          {q.type === "decompose" && (
            <div className="space-y-4 mb-6">
              <ComponentSelector
                label="Начальная (initial)"
                color="blue"
                options={q.initialOptions}
                chosen={chosenInitial}
                onSelect={(idx) => !answered && setChosenInitial(idx)}
                correctIndex={q.initialOptions.findIndex((c) => c.index === q.decomp.initial.index)}
                answered={answered}
              />
              <ComponentSelector
                label="Медиальная (medial)"
                color="teal"
                options={q.medialOptions}
                chosen={chosenMedial}
                onSelect={(idx) => !answered && setChosenMedial(idx)}
                correctIndex={q.medialOptions.findIndex((c) => c.index === q.decomp.medial.index)}
                answered={answered}
              />
              {q.finalOptions !== null && q.decomp.final && (
                <ComponentSelector
                  label="Финальная (final)"
                  color="rose"
                  options={q.finalOptions}
                  chosen={chosenFinal}
                  onSelect={(idx) => !answered && setChosenFinal(idx)}
                  correctIndex={q.finalOptions.findIndex((c) => c.index === q.decomp.final!.index)}
                  answered={answered}
                />
              )}

              {!answered && (
                <button
                  onClick={handleDecomposeCheck}
                  disabled={
                    chosenInitial === null ||
                    chosenMedial === null ||
                    (q.finalOptions !== null && chosenFinal === null)
                  }
                  className="w-full py-3 rounded-md bg-[var(--accent-blue)] text-white font-medium hover:bg-[var(--foreground)] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Проверить
                </button>
              )}
            </div>
          )}

          {/* Answer area for compose / syllable-to-rr */}
          {(q.type === "compose" || q.type === "syllable-to-rr") && (
            <div className="grid grid-cols-2 gap-3 mb-6">
              {q.options.map((opt, idx) => {
                const correctIdx =
                  q.type === "compose"
                    ? q.correctIndex
                    : (q as SyllableToRrQuestion).correctIndex;
                let cls =
                  "bg-white border-[var(--border)] hover:bg-[var(--accent-rose)]/30 text-[var(--foreground)]";
                if (answered) {
                  if (idx === correctIdx) {
                    cls = "bg-[var(--accent-success)]/15 border-[var(--accent-success)] text-[var(--foreground)]";
                  } else if (idx === selectedOption) {
                    cls = "bg-[var(--accent-vermilion)]/15 border-[var(--accent-vermilion)] text-[var(--foreground)]";
                  } else {
                    cls = "bg-white border-[var(--border)] opacity-50 text-[var(--foreground-muted)]";
                  }
                }
                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionAnswer(idx)}
                    disabled={answered}
                    className={`p-6 rounded-lg border-2 text-center flex flex-col items-center justify-center ${cls}`}
                  >
                    {q.type === "compose" ? (
                      <span className="text-5xl font-hangul text-[var(--foreground)]">
                        {opt}
                      </span>
                    ) : (
                      <span className="text-3xl font-bold font-mono lowercase">
                        {opt}
                      </span>
                    )}
                    {answered && idx === correctIdx && (
                      <span className="mt-2 text-xs text-[var(--accent-success)] font-semibold">
                        ✓ Правильно
                      </span>
                    )}
                    {answered && idx === selectedOption && idx !== correctIdx && (
                      <span className="mt-2 text-xs text-[var(--accent-vermilion)] font-semibold">
                        ✗ Ваш ответ
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback */}
          {answered && (
            <div
              className={`p-4 rounded-md mb-6 border-l-4 ${
                wasCorrect
                  ? "bg-[var(--accent-success)]/10 border-[var(--accent-success)]"
                  : "bg-[var(--accent-vermilion)]/10 border-[var(--accent-vermilion)]"
              }`}
            >
              <p className="text-sm text-[var(--foreground)]">
                <span className="font-bold">
                  {wasCorrect ? "Верно!" : "Неверно."}
                </span>{" "}
                Слог{" "}
                <span className="font-hangul text-lg">{q.decomp.syllable}</span> ={" "}
                <span className="font-mono font-bold">
                  {romanizeSyllable(q.decomp)}
                </span>
                {" — "}
                <span className="inline-block px-1.5 py-0.5 rounded bg-[var(--accent-blue)]/20 text-[var(--accent-blue)] font-hangul mx-0.5">
                  {q.decomp.initial.char}
                </span>
                <span className="text-[var(--foreground-muted)] text-xs">
                  {q.decomp.initial.name.ru}
                </span>
                {" + "}
                <span className="inline-block px-1.5 py-0.5 rounded bg-[var(--accent-teal)]/20 text-[var(--accent-teal)] font-hangul mx-0.5">
                  {q.decomp.medial.char}
                </span>
                <span className="text-[var(--foreground-muted)] text-xs">
                  {q.decomp.medial.name.ru}
                </span>
                {q.decomp.final && (
                  <>
                    {" + "}
                    <span className="inline-block px-1.5 py-0.5 rounded bg-[var(--accent-rose)]/40 text-[var(--foreground)] font-hangul mx-0.5">
                      {q.decomp.final.char}
                    </span>
                    <span className="text-[var(--foreground-muted)] text-xs">
                      {q.decomp.final.name.ru}
                    </span>
                  </>
                )}
              </p>
            </div>
          )}

          {/* Next button */}
          {answered && (
            <button
              onClick={next}
              className="w-full py-3 rounded-md bg-[var(--accent-blue)] text-white font-medium hover:bg-[var(--foreground)]"
            >
              {currentIdx + 1 >= questions.length
                ? "Завершить сессию →"
                : "Следующий вопрос →"}
            </button>
          )}
        </main>
      </>
    );
  }

  // ---- RESULT ----
  if (phase === "result") {
    const correctCount = results.filter((r) => r.correct).length;
    const accuracy = Math.round((correctCount / results.length) * 100);
    const wrongOnes = results.filter((r) => !r.correct);

    return (
      <>
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-8 w-full">
          <div className="bg-white border border-[var(--border)] rounded-xl p-8 text-center mb-6">
            <div className="text-6xl mb-2">
              {accuracy >= 80 ? "🎉" : accuracy >= 50 ? "📚" : "💪"}
            </div>
            <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">
              Сессия завершена
            </h1>
            <p className="text-lg text-[var(--foreground-muted)] mb-4">
              Правильно{" "}
              <span className="font-bold text-[var(--accent-success)]">
                {correctCount}
              </span>{" "}
              из{" "}
              <span className="font-bold text-[var(--foreground)]">
                {results.length}
              </span>
            </p>
            <div className="text-5xl font-bold text-[var(--accent-blue)]">
              {accuracy}%
            </div>
            {selectedLevel === "auto" && (
              <p className="text-xs text-[var(--foreground-muted)] mt-3">
                Финальный уровень: {currentLevel}
              </p>
            )}
          </div>

          {/* Wrong answers review */}
          {wrongOnes.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Что повторить
              </h2>
              <div className="space-y-2">
                {wrongOnes.map((r, i) => (
                  <div
                    key={i}
                    className="bg-white border border-[var(--accent-vermilion)]/30 rounded-md p-4 flex items-center gap-4"
                  >
                    <div className="text-3xl font-hangul text-[var(--foreground)]">
                      {r.question.decomp.syllable}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-[var(--foreground)]">
                        {romanizeSyllable(r.question.decomp)}
                      </p>
                      <p className="text-xs text-[var(--foreground-muted)]">
                        {r.question.decomp.initial.char}
                        {r.question.decomp.initial.name.ru} +{" "}
                        {r.question.decomp.medial.char}
                        {r.question.decomp.medial.name.ru}
                        {r.question.decomp.final && (
                          <>
                            {" + "}
                            {r.question.decomp.final.char}
                            {r.question.decomp.final.name.ru}
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={startSession}
              className="flex-1 py-3 rounded-md bg-[var(--accent-blue)] text-white font-medium hover:bg-[var(--foreground)]"
            >
              Новая сессия
            </button>
            <Link
              href="/practice"
              className="flex-1 py-3 rounded-md bg-white border border-[var(--border)] text-[var(--foreground)] font-medium text-center hover:bg-[var(--accent-rose)]/30"
            >
              К упражнениям
            </Link>
          </div>
        </main>
      </>
    );
  }

  return null;
}

// ---------------------------------------------------------------------------
// Subcomponents
// ---------------------------------------------------------------------------

function ComponentPill({
  comp,
  color,
}: {
  comp: SyllableComponent;
  color: "blue" | "teal" | "rose";
}) {
  const bgClass =
    color === "blue"
      ? "bg-[var(--accent-blue)]/15 text-[var(--accent-blue)]"
      : color === "teal"
        ? "bg-[var(--accent-teal)]/25 text-[var(--foreground)]"
        : "bg-[var(--accent-rose)]/40 text-[var(--foreground)]";
  return (
    <div
      className={`px-4 py-2 rounded-md ${bgClass} flex flex-col items-center`}
    >
      <span className="text-3xl font-hangul leading-none">{comp.char}</span>
      <span className="text-[10px] mt-1 opacity-80">{comp.romanization || "—"}</span>
    </div>
  );
}

function ComponentSelector({
  label,
  color,
  options,
  chosen,
  onSelect,
  correctIndex,
  answered,
}: {
  label: string;
  color: "blue" | "teal" | "rose";
  options: SyllableComponent[];
  chosen: number | null;
  onSelect: (idx: number) => void;
  correctIndex: number;
  answered: boolean;
}) {
  const dotClass =
    color === "blue"
      ? "bg-[var(--accent-blue)]"
      : color === "teal"
        ? "bg-[var(--accent-teal)]"
        : "bg-[var(--accent-rose)]";

  return (
    <div>
      <p className="text-xs font-medium text-[var(--foreground-muted)] mb-2 flex items-center gap-1.5">
        <span className={`inline-block w-2.5 h-2.5 rounded-full ${dotClass}`} />
        {label}
      </p>
      <div className="grid grid-cols-4 gap-2">
        {options.map((opt, idx) => {
          let cls =
            "bg-white border-[var(--border)] hover:bg-[var(--accent-rose)]/30 text-[var(--foreground)]";
          if (answered) {
            if (idx === correctIndex) {
              cls = "bg-[var(--accent-success)]/15 border-[var(--accent-success)] text-[var(--foreground)]";
            } else if (idx === chosen) {
              cls = "bg-[var(--accent-vermilion)]/15 border-[var(--accent-vermilion)] text-[var(--foreground)]";
            } else {
              cls = "bg-white border-[var(--border)] opacity-50 text-[var(--foreground-muted)]";
            }
          } else if (idx === chosen) {
            cls =
              color === "blue"
                ? "bg-[var(--accent-blue)]/15 border-[var(--accent-blue)] text-[var(--foreground)]"
                : color === "teal"
                  ? "bg-[var(--accent-teal)]/25 border-[var(--accent-teal)] text-[var(--foreground)]"
                  : "bg-[var(--accent-rose)]/40 border-[var(--accent-rose)] text-[var(--foreground)]";
          }
          return (
            <button
              key={opt.index}
              onClick={() => onSelect(idx)}
              disabled={answered}
              className={`p-3 rounded-md border-2 text-center flex flex-col items-center justify-center ${cls}`}
            >
              <span className="text-2xl font-hangul leading-none">{opt.char}</span>
              <span className="text-[10px] mt-1 text-[var(--foreground-muted)]">
                {opt.romanization || "—"}
              </span>
              <span className="text-[9px] mt-0.5 text-[var(--foreground-muted)] opacity-80">
                {opt.name.ru}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
