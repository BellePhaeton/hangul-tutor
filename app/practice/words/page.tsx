"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import Header from "../../../components/Header";
import {
  WORDS,
  CATEGORIES,
} from "../../../lib/data/words";
import { Word, WordCategory } from "../../../lib/types";
import { useProgress } from "../../../lib/store/progress";
import { useWordMastery } from "../../../lib/store/word-mastery";
import { useWakeLock } from "../../../lib/useWakeLock";

type TaskType = "hangul-to-ru" | "ru-to-hangul" | "hangul-to-rr" | "mixed";
type Phase = "intro" | "question" | "result";

interface Question {
  word: Word;
  taskType: Exclude<TaskType, "mixed">;
  options: string[];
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

function pickDistractors<T>(
  correct: T,
  pool: T[],
  count: number,
  isEqual: (a: T, b: T) => boolean
): T[] {
  const others = shuffle(pool.filter((p) => !isEqual(p, correct)));
  return others.slice(0, count);
}

function buildQuestion(
  pool: Word[],
  taskType: Exclude<TaskType, "mixed">
): Question {
  const word = pool[Math.floor(Math.random() * pool.length)];
  let correctOption: string;
  let optionsPool: string[];
  let isEqual: (a: string, b: string) => boolean;

  if (taskType === "hangul-to-ru") {
    correctOption = word.translations.ru;
    optionsPool = WORDS.map((w) => w.translations.ru);
    isEqual = (a, b) => a === b;
  } else if (taskType === "ru-to-hangul") {
    correctOption = word.hangul;
    optionsPool = WORDS.map((w) => w.hangul);
    isEqual = (a, b) => a === b;
  } else {
    // hangul-to-rr
    correctOption = word.romanization;
    optionsPool = WORDS.map((w) => w.romanization);
    isEqual = (a, b) => a.toLowerCase() === b.toLowerCase();
  }

  const distractors = pickDistractors(correctOption, optionsPool, 3, isEqual);
  const options = shuffle([correctOption, ...distractors]);
  const correctIndex = options.findIndex((o) => isEqual(o, correctOption));
  return { word, taskType, options, correctIndex };
}

function resolveTaskType(taskType: TaskType): Exclude<TaskType, "mixed"> {
  if (taskType !== "mixed") return taskType;
  const r = Math.random();
  if (r < 1 / 3) return "hangul-to-ru";
  if (r < 2 / 3) return "ru-to-hangul";
  return "hangul-to-rr";
}

export default function WordsTrainingPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const [phase, setPhase] = useState<Phase>("intro");
  const [taskType, setTaskType] = useState<TaskType>("mixed");
  const [activeCategory, setActiveCategory] = useState<WordCategory | "all">(
    "all"
  );

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<
    { question: Question; correct: boolean }[]
  >([]);

  const recordAnswer = useProgress((s) => s.recordAnswer);
  const recordWordMastery = useWordMastery((s) => s.recordAnswer);
  const { request: requestWakeLock, release: releaseWakeLock } = useWakeLock();

  // Build pool based on category filter
  const pool = useMemo(() => {
    if (activeCategory === "all") return WORDS;
    return WORDS.filter((w) => w.category === activeCategory);
  }, [activeCategory]);

  // Keep screen on during question phase
  useEffect(() => {
    if (phase === "question") {
      requestWakeLock();
      return () => releaseWakeLock();
    }
  }, [phase, requestWakeLock, releaseWakeLock]);

  const startSession = useCallback(() => {
    if (pool.length < 4) {
      alert("В выбранной категории слишком мало слов (минимум 4)");
      return;
    }
    const qs: Question[] = [];
    const used = new Set<string>();
    let attempts = 0;
    while (qs.length < SESSION_SIZE && attempts < 200) {
      attempts++;
      const q = buildQuestion(pool, resolveTaskType(taskType));
      if (used.has(q.word.id)) continue;
      used.add(q.word.id);
      qs.push(q);
    }
    setQuestions(qs);
    setCurrentIdx(0);
    setSelectedIdx(null);
    setAnswered(false);
    setResults([]);
    setPhase("question");
  }, [pool, taskType]);

  const handleAnswer = (idx: number) => {
    if (answered) return;
    const q = questions[currentIdx];
    setSelectedIdx(idx);
    const correct = idx === q.correctIndex;
    setAnswered(true);
    recordAnswer("words", correct);
    recordWordMastery(q.word.id, "words", correct);
    setResults((r) => [...r, { question: q, correct }]);
  };

  const next = () => {
    if (currentIdx + 1 >= questions.length) {
      setPhase("result");
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedIdx(null);
      setAnswered(false);
    }
  };

  const speak = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ko-KR";
    u.rate = 0.8;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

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
            Тренировка слов
          </h1>
          <p className="text-[var(--foreground-muted)] mb-8">
            Сессия из {SESSION_SIZE} вопросов. Каждое слово имеет свой mastery
            score (0-100) — ошибаешься, слово повторяется чаще.
          </p>

          {/* Task type selector */}
          <div className="mb-6">
            <p className="text-sm font-medium text-[var(--foreground)] mb-2">
              Тип задания:
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "hangul-to-ru", label: "Хангыль → перевод" },
                  { id: "ru-to-hangul", label: "Перевод → хангыль" },
                  { id: "hangul-to-rr", label: "Хангыль → RR" },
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

          {/* Category filter */}
          <div className="mb-8">
            <p className="text-sm font-medium text-[var(--foreground)] mb-2">
              Категория:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveCategory("all")}
                className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
                  activeCategory === "all"
                    ? "bg-[var(--accent-blue)] text-white border-[var(--accent-blue)]"
                    : "bg-white text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent-rose)]/30"
                }`}
              >
                Все ({WORDS.length})
              </button>
              {CATEGORIES.map((cat) => {
                const count = WORDS.filter((w) => w.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
                      activeCategory === cat.id
                        ? "bg-[var(--accent-blue)] text-white border-[var(--accent-blue)]"
                        : "bg-white text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent-rose)]/30"
                    }`}
                  >
                    {cat.icon} {cat.ru} ({count})
                  </button>
                );
              })}
            </div>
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
    const progress = ((currentIdx + (answered ? 1 : 0)) / questions.length) * 100;

    const taskLabel =
      q.taskType === "hangul-to-ru"
        ? "Выбери перевод этого слова"
        : q.taskType === "ru-to-hangul"
          ? "Выбери корейское написание"
          : "Выбери романизацию";

    const promptContent =
      q.taskType === "hangul-to-ru" || q.taskType === "hangul-to-rr"
        ? q.word.hangul
        : q.word.translations.ru;

    const isHangulPrompt =
      q.taskType === "hangul-to-ru" || q.taskType === "hangul-to-rr";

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
                {q.taskType === "hangul-to-ru"
                  ? "Хангыль → перевод"
                  : q.taskType === "ru-to-hangul"
                    ? "Перевод → хангыль"
                    : "Хангыль → RR"}
              </span>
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
              {taskLabel}
            </p>
            <div className="flex items-center justify-center gap-3">
              <div
                className={
                  isHangulPrompt
                    ? "text-6xl sm:text-7xl font-hangul text-[var(--foreground)] leading-none"
                    : "text-3xl sm:text-4xl font-bold text-[var(--foreground)]"
                }
              >
                {promptContent}
              </div>
              {isHangulPrompt && (
                <button
                  onClick={() => speak(q.word.hangul)}
                  className="px-3 py-2 rounded-md bg-[var(--accent-teal)]/30 hover:bg-[var(--accent-teal)]/50 text-sm font-medium border border-[var(--accent-teal)]"
                  title="Произнести"
                >
                  🔊
                </button>
              )}
            </div>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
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
              const isHangulOption =
                q.taskType === "ru-to-hangul";
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={answered}
                  className={`p-4 rounded-lg border-2 text-left flex items-center ${cls}`}
                >
                  <span
                    className={
                      isHangulOption
                        ? "text-2xl font-hangul mr-2"
                        : "text-base"
                    }
                  >
                    {opt}
                  </span>
                  {answered && idx === q.correctIndex && (
                    <span className="ml-auto text-xs text-[var(--accent-success)] font-semibold">
                      ✓
                    </span>
                  )}
                  {answered && idx === selectedIdx && idx !== q.correctIndex && (
                    <span className="ml-auto text-xs text-[var(--accent-vermilion)] font-semibold">
                      ✗
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {answered && (
            <div
              className={`p-4 rounded-md mb-6 border-l-4 ${
                selectedIdx === q.correctIndex
                  ? "bg-[var(--accent-success)]/10 border-[var(--accent-success)]"
                  : "bg-[var(--accent-vermilion)]/10 border-[var(--accent-vermilion)]"
              }`}
            >
              <p className="text-sm text-[var(--foreground)]">
                <span className="font-bold">
                  {selectedIdx === q.correctIndex ? "Верно!" : "Неверно."}
                </span>{" "}
                <span className="font-hangul text-lg">{q.word.hangul}</span>{" "}
                (<span className="font-mono">{q.word.romanization}</span>) —{" "}
                {q.word.translations.ru}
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
                    <button
                      onClick={() => speak(r.question.word.hangul)}
                      className="text-2xl font-hangul text-[var(--foreground)] hover:text-[var(--accent-blue)]"
                    >
                      {r.question.word.hangul}
                    </button>
                    <div className="flex-1">
                      <p className="font-bold text-[var(--foreground)]">
                        {r.question.word.translations.ru}
                      </p>
                      <p className="text-xs text-[var(--foreground-muted)] font-mono">
                        {r.question.word.romanization}
                      </p>
                    </div>
                    <span className="text-sm">🔊</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {wrongOnes.length === 0 && (
            <div className="bg-[var(--accent-success)]/10 border border-[var(--accent-success)]/30 rounded-md p-4 text-center mb-6">
              <p className="text-[var(--accent-success)] font-semibold">
                Без ошибок! Все слова отмечены как повторенные.
              </p>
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
