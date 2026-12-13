"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Header from "../../../components/Header";
import { ALL_GRAPHEMES, CONSONANTS, VOWELS } from "../../../lib/data/graphemes";
import { Grapheme } from "../../../lib/types";
import { useProgress } from "../../../lib/store/progress";
import { useMastery } from "../../../lib/store/mastery";
import { useWakeLock } from "../../../lib/useWakeLock";

type Mode = "a" | "b"; // A: grapheme -> romanization, B: romanization -> grapheme
type Phase = "intro" | "question" | "result";

interface Question {
  target: Grapheme;
  options: Grapheme[]; // 4 options, including target
  correctIndex: number;
}

const SESSION_SIZE = 10;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Picks distractors from the same subcategory first, then same category. */
function pickDistractors(target: Grapheme, count: number): Grapheme[] {
  const sameSub = ALL_GRAPHEMES.filter(
    (g) => g.id !== target.id && g.subcategory === target.subcategory
  );
  const sameCat = ALL_GRAPHEMES.filter(
    (g) =>
      g.id !== target.id &&
      g.subcategory !== target.subcategory &&
      g.category === target.category
  );
  const others = ALL_GRAPHEMES.filter(
    (g) =>
      g.id !== target.id &&
      g.category !== target.category
  );
  const pool = [...shuffle(sameSub), ...shuffle(sameCat), ...shuffle(others)];
  return pool.slice(0, count);
}

function buildQuestion(mode: Mode): Question {
  const target = ALL_GRAPHEMES[Math.floor(Math.random() * ALL_GRAPHEMES.length)];
  const distractors = pickDistractors(target, 3);
  const options = shuffle([target, ...distractors]);
  // For both modes we just track which option is the target by id
  const correctIndex = options.findIndex((o) => o.id === target.id);
  return { target, options, correctIndex };
}

export default function RecognitionPage() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<
    { question: Question; chosen: number; correct: boolean }[]
  >([]);

  const recordAnswer = useProgress((s) => s.recordAnswer);
  const markLearned = useProgress((s) => s.markGraphemeLearned);
  const recordMastery = useMastery((s) => s.recordAnswer);
  const [hydrated, setHydrated] = useState(false);
  const { request: requestWakeLock, release: releaseWakeLock } = useWakeLock();

  useEffect(() => {
    setHydrated(true);
  }, []);

  // Keep screen on during active training
  useEffect(() => {
    if (phase === "question") {
      requestWakeLock();
      return () => releaseWakeLock();
    }
  }, [phase, requestWakeLock, releaseWakeLock]);

  // Filter graphemes based on category selection in intro
  const [filter, setFilter] = useState<"all" | "consonants" | "vowels">("all");
  const pool = useMemo(() => {
    if (filter === "consonants") return CONSONANTS;
    if (filter === "vowels") return VOWELS;
    return ALL_GRAPHEMES;
  }, [filter]);

  function startSession(selectedMode: Mode) {
    setMode(selectedMode);
    const qs: Question[] = [];
    const used = new Set<string>();
    let attempts = 0;
    while (qs.length < SESSION_SIZE && attempts < 100) {
      attempts++;
      const target = pool[Math.floor(Math.random() * pool.length)];
      if (used.has(target.id)) continue;
      used.add(target.id);
      const distractors = pickDistractors(target, 3);
      const options = shuffle([target, ...distractors]);
      const correctIndex = options.findIndex((o) => o.id === target.id);
      qs.push({ target, options, correctIndex });
    }
    setQuestions(qs);
    setCurrent(0);
    setSelectedIdx(null);
    setAnswered(false);
    setResults([]);
    setPhase("question");
  }

  function handleAnswer(idx: number) {
    if (answered) return;
    setSelectedIdx(idx);
    setAnswered(true);
    const q = questions[current];
    const correct = idx === q.correctIndex;
    const exerciseType = mode === "a" ? "recognition-a" : "recognition-b";
    recordAnswer(exerciseType, correct);
    // Feed the unified mastery tracker
    recordMastery(q.target.id, exerciseType, correct);
    setResults((r) => [...r, { question: q, chosen: idx, correct }]);
    if (correct) {
      markLearned(q.target.id);
    }
  }

  function next() {
    if (current + 1 >= questions.length) {
      setPhase("result");
    } else {
      setCurrent((c) => c + 1);
      setSelectedIdx(null);
      setAnswered(false);
    }
  }

  // ----- INTRO SCREEN -----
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
            Распознавание графем
          </h1>
          <p className="text-[var(--foreground-muted)] mb-8">
            Тренируй ассоциацию «графема ↔ романизация». Сессия —{" "}
            {SESSION_SIZE} вопросов.
          </p>

          {/* Filter */}
          <div className="mb-6">
            <p className="text-sm font-medium text-[var(--foreground)] mb-2">
              Что тренируем:
            </p>
            <div className="flex gap-2">
              {(
                [
                  { id: "all", label: "Всё" },
                  { id: "consonants", label: "Только согласные" },
                  { id: "vowels", label: "Только гласные" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
                    filter === opt.id
                      ? "bg-[var(--accent-blue)] text-white border-[var(--accent-blue)]"
                      : "bg-white text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent-rose)]/30"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mode cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ModeCard
              title="Графема → Романизация"
              subtitle="Режим A"
              description="Видишь символ хангыля, выбираешь его романизацию. Тренирует чтение."
              example="ㄱ → ?"
              onClick={() => startSession("a")}
            />
            <ModeCard
              title="Романизация → Графема"
              subtitle="Режим B"
              description="Видишь романизацию, выбираешь соответствующий символ. Тренирует письмо."
              example="g → ?"
              onClick={() => startSession("b")}
            />
          </div>
        </main>
      </>
    );
  }

  // ----- QUESTION SCREEN -----
  if (phase === "question" && mode) {
    const q = questions[current];
    const progress = ((current + (answered ? 1 : 0)) / questions.length) * 100;

    return (
      <>
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-8 w-full">
          {/* Progress bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-[var(--foreground-muted)] mb-1">
              <span>
                Вопрос {current + 1} из {questions.length}
              </span>
              <span>Режим {mode === "a" ? "A: символ → RR" : "B: RR → символ"}</span>
            </div>
            <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent-blue)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <div className="bg-white border border-[var(--border)] rounded-xl p-8 mb-6 text-center">
            <p className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] mb-4">
              {mode === "a"
                ? "Выбери романизацию этого символа"
                : "Выбери символ для этой романизации"}
            </p>
            {mode === "a" ? (
              <div className="text-9xl font-hangul text-[var(--foreground)] leading-none mb-2">
                {q.target.char}
              </div>
            ) : (
              <div className="text-7xl font-bold text-[var(--accent-blue)] mb-2 font-mono lowercase">
                {q.target.romanization || "(пусто)"}
              </div>
            )}
          </div>

          {/* Options */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {q.options.map((opt, idx) => {
              let cls =
                "bg-white border-[var(--border)] hover:bg-[var(--accent-rose)]/30 text-[var(--foreground)]";
              if (answered) {
                if (idx === q.correctIndex) {
                  cls = "bg-[var(--accent-success)]/15 border-[var(--accent-success)] text-[var(--foreground)]";
                } else if (idx === selectedIdx) {
                  cls = "bg-[var(--accent-vermilion)]/15 border-[var(--accent-vermilion)] text-[var(--foreground)]";
                } else {
                  cls = "bg-white border-[var(--border)] opacity-50 text-[var(--foreground-muted)]";
                }
              }
              return (
                <button
                  key={opt.id}
                  onClick={() => handleAnswer(idx)}
                  disabled={answered}
                  className={`p-6 rounded-lg border-2 text-center flex flex-col items-center justify-center ${cls}`}
                >
                  {mode === "a" ? (
                    <span className="text-3xl font-bold font-mono lowercase">
                      {opt.romanization || "(пусто)"}
                    </span>
                  ) : (
                    <span className="text-5xl font-hangul text-[var(--foreground)]">
                      {opt.char}
                    </span>
                  )}
                  {answered && idx === q.correctIndex && (
                    <span className="mt-2 text-xs text-[var(--accent-success)] font-semibold">
                      ✓ Правильно
                    </span>
                  )}
                  {answered && idx === selectedIdx && idx !== q.correctIndex && (
                    <span className="mt-2 text-xs text-[var(--accent-vermilion)] font-semibold">
                      ✗ Ваш ответ
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {answered && (
            <div className="bg-[var(--accent-teal)]/10 border-l-4 border-[var(--accent-teal)] p-4 rounded-r-md mb-6">
              <p className="text-sm text-[var(--foreground)]">
                <span className="font-bold">
                  {selectedIdx === q.correctIndex ? "Верно!" : "Неверно."}
                </span>{" "}
                <span className="font-hangul text-lg">{q.target.char}</span> ={" "}
                <span className="font-mono font-bold">{q.target.romanization || "(пусто)"}</span>
                {q.target.name && (
                  <> — {q.target.name.ru}</>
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
              {current + 1 >= questions.length
                ? "Завершить сессию →"
                : "Следующий вопрос →"}
            </button>
          )}
        </main>
      </>
    );
  }

  // ----- RESULT SCREEN -----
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
            <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
              Сессия завершена
            </h1>
            <p className="text-lg text-[var(--foreground-muted)] mb-4">
              Правильно <span className="font-bold text-[var(--accent-success)]">{correctCount}</span>
              {" "}из{" "}
              <span className="font-bold text-[var(--foreground)]">{results.length}</span>
            </p>
            <div className="text-5xl font-bold text-[var(--accent-blue)]">
              {accuracy}%
            </div>
            {hydrated && (
              <p className="text-xs text-[var(--foreground-muted)] mt-3">
                Прогресс сохранён в браузере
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
                      {r.question.target.char}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-[var(--foreground)]">
                        {r.question.target.romanization || "(пусто)"}
                        {r.question.target.name && (
                          <span className="text-sm font-normal text-[var(--foreground-muted)] ml-2">
                            {r.question.target.name.ru}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[var(--foreground-muted)]">
                        Ваш ответ:{" "}
                        <span className="font-mono">
                          {mode === "a"
                            ? r.question.options[r.chosen].romanization || "(пусто)"
                            : r.question.options[r.chosen].char}
                        </span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {wrongOnes.length === 0 && (
            <div className="bg-[var(--accent-success)]/10 border border-[var(--accent-success)]/30 rounded-md p-4 text-center mb-6">
              <p className="text-[var(--accent-success)] font-semibold">
                Без ошибок! Все графемы отмечены как изученные.
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => startSession(mode!)}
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

function ModeCard({
  title,
  subtitle,
  description,
  example,
  onClick,
}: {
  title: string;
  subtitle: string;
  description: string;
  example: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="text-left bg-white border border-[var(--border)] rounded-lg p-6 hover:border-[var(--accent-blue)] hover:shadow-md transition-all"
    >
      <p className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] mb-1">
        {subtitle}
      </p>
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-2">{title}</h3>
      <div className="text-2xl font-hangul text-[var(--accent-vermilion)] mb-2">
        {example}
      </div>
      <p className="text-sm text-[var(--foreground-muted)]">{description}</p>
    </button>
  );
}
