"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Header from "../../../components/Header";
import { ALL_GRAPHEMES } from "../../../lib/data/graphemes";
import {
  Grapheme,
  WeightedGrapheme,
  RingDirection,
  RingAnswerMode,
  RingSessionStats,
} from "../../../lib/types";
import { useWeights, MAX_WEIGHT, STREAK_THRESHOLD } from "../../../lib/store/weights";
import { useProgress } from "../../../lib/store/progress";
import {
  pickNextGrapheme,
  pickDistractors,
  updateAfterAnswer,
  weightToColor,
} from "../../../lib/spaced-repetition";

interface Question {
  target: Grapheme;
  direction: RingDirection;
  options: Grapheme[]; // 4 options including target (for buttons mode)
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function newQuestion(
  weights: Record<string, WeightedGrapheme>,
  lastId: string | null,
  direction?: RingDirection
): Question {
  const target = pickNextGrapheme(weights, lastId);
  const dir: RingDirection = direction ?? (Math.random() < 0.5 ? "a" : "b");
  const distractors = pickDistractors(target, 3);
  const options = shuffle([target, ...distractors]);
  return { target, direction: dir, options };
}

function newSessionStats(): RingSessionStats {
  return {
    total: 0,
    correct: 0,
    sessionStreak: 0,
    bestStreak: 0,
    recent: [],
    startedAt: new Date().toISOString(),
  };
}

export default function RingPage() {
  const weightsMap = useWeights((s) => s.weights);
  const lastId = useWeights((s) => s.lastId);
  const setWeight = useWeights((s) => s.set);
  const setLastId = useWeights((s) => s.setLastId);
  const resetWeights = useWeights((s) => s.reset);
  const recordAnswer = useProgress((s) => s.recordAnswer);

  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  // Phase: "intro" — choose settings; "running" — actively training; "summary" — session ended
  const [phase, setPhase] = useState<"intro" | "running" | "summary">("intro");

  // Settings
  const [answerMode, setAnswerMode] = useState<RingAnswerMode>("buttons");
  const [directionMode, setDirectionMode] = useState<"mixed" | "a" | "b">("mixed");

  // Current question state
  const [question, setQuestion] = useState<Question | null>(null);
  const [answered, setAnswered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");

  // Session stats
  const [session, setSession] = useState<RingSessionStats>(newSessionStats);

  // Track whether last answer was correct (used in feedback display for both modes)
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);

  const startSession = useCallback(() => {
    const q = newQuestion(weightsMap, lastId, directionMode === "mixed" ? undefined : directionMode);
    setQuestion(q);
    setAnswered(false);
    setSelectedIdx(null);
    setInputValue("");
    setWasCorrect(null);
    setSession(newSessionStats());
    setPhase("running");
  }, [weightsMap, lastId, directionMode]);

  const stopSession = useCallback(() => {
    setPhase("summary");
  }, []);

  const advance = useCallback(() => {
    const q = newQuestion(weightsMap, lastId, directionMode === "mixed" ? undefined : directionMode);
    setQuestion(q);
    setAnswered(false);
    setSelectedIdx(null);
    setInputValue("");
    setWasCorrect(null);
  }, [weightsMap, lastId, directionMode]);

  const handleAnswer = useCallback(
    (correct: boolean) => {
      if (!question || answered) return;

      const prev = weightsMap[question.target.id];
      if (!prev) return;

      const updated = updateAfterAnswer(prev, correct);
      setWeight(question.target.id, updated);
      setLastId(question.target.id);
      recordAnswer("ring", correct);
      setWasCorrect(correct);

      setSession((s) => {
        const newStreak = correct ? s.sessionStreak + 1 : 0;
        const recent = [...s.recent, correct].slice(-20);
        return {
          ...s,
          total: s.total + 1,
          correct: s.correct + (correct ? 1 : 0),
          sessionStreak: newStreak,
          bestStreak: Math.max(s.bestStreak, newStreak),
          recent,
        };
      });
      setAnswered(true);
    },
    [question, answered, weightsMap, setWeight, setLastId, recordAnswer]
  );

  const handleButtonAnswer = (idx: number) => {
    if (!question || answered) return;
    setSelectedIdx(idx);
    const correct = question.options[idx].id === question.target.id;
    handleAnswer(correct);
  };

  const handleInputSubmit = () => {
    if (!question || answered) return;
    const guess = inputValue.trim().toLowerCase();
    const expected = question.target.romanization.trim().toLowerCase();
    // Accept the answer if it matches (allowing for the "—" placeholder for silent ieung)
    const correct = guess !== "" && (guess === expected || (expected === "" && guess === "(пусто)"));
    handleAnswer(correct);
  };

  // Keyboard handler for input mode
  useEffect(() => {
    if (phase !== "running" || answerMode !== "input" || answered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleInputSubmit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, answerMode, answered, inputValue, question]);

  // Advance to next question on Enter or Space after answering
  useEffect(() => {
    if (phase !== "running" || !answered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, answered, advance]);

  // ---- INTRO SCREEN ----
  if (phase === "intro" || !hydrated) {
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
            Кольцевая тренировка
          </h1>
          <p className="text-[var(--foreground-muted)] mb-6">
            Бесконечная тренировка с весами. Графемы, в которых вы ошибаетесь,
            появляются чаще. Пять правильных ответов подряд гасят вес до нуля.
          </p>

          {/* Algorithm explainer */}
          <div className="bg-[var(--accent-teal)]/10 border-l-4 border-[var(--accent-teal)] p-4 rounded-r-md mb-8 text-sm">
            <p className="font-semibold text-[var(--foreground)] mb-2">Как работает:</p>
            <ul className="space-y-1 text-[var(--foreground-muted)]">
              <li>• Неправильный ответ: <strong className="text-[var(--accent-vermilion)]">+2 к весу</strong> (макс. {MAX_WEIGHT})</li>
              <li>• Правильный ответ: <strong className="text-[var(--accent-success)]">−1 к весу</strong></li>
              <li>• Streak из <strong>{STREAK_THRESHOLD}</strong> правильных подряд: вес обнуляется</li>
              <li>• После 10+ правильных с точностью 90%+ — графема «освоена» (почти исчезает)</li>
            </ul>
          </div>

          {/* Settings */}
          <div className="space-y-6 mb-8">
            <SettingRow label="Направление:">
              <PillGroup
                value={directionMode}
                onChange={(v) => setDirectionMode(v as "mixed" | "a" | "b")}
                options={[
                  { value: "mixed", label: "Случайно оба" },
                  { value: "a", label: "Символ → RR" },
                  { value: "b", label: "RR → Символ" },
                ]}
              />
            </SettingRow>

            <SettingRow label="Тип ответа:">
              <PillGroup
                value={answerMode}
                onChange={(v) => setAnswerMode(v as RingAnswerMode)}
                options={[
                  { value: "buttons", label: "4 кнопки" },
                  { value: "input", label: "Ввод текста" },
                ]}
              />
            </SettingRow>
          </div>

          {/* Existing state overview */}
          {hydrated && (
            <div className="mb-8">
              <p className="text-sm font-medium text-[var(--foreground)] mb-3">
                Текущее состояние весов:
              </p>
              <HeatMap weights={weightsMap} compact />
            </div>
          )}

          <button
            onClick={startSession}
            className="w-full py-4 rounded-md bg-[var(--accent-blue)] text-white text-lg font-medium hover:bg-[var(--foreground)]"
          >
            Начать тренировку →
          </button>

          {hydrated && (
            <div className="mt-4 text-center">
              <button
                onClick={() => {
                  if (confirm("Сбросить все веса? Это удалит прогресс кольцевой тренировки.")) {
                    resetWeights();
                  }
                }}
                className="text-xs text-[var(--foreground-muted)] hover:text-[var(--accent-vermilion)]"
              >
                Сбросить все веса
              </button>
            </div>
          )}
        </main>
      </>
    );
  }

  // ---- SUMMARY SCREEN ----
  if (phase === "summary") {
    const accuracy =
      session.total === 0 ? 0 : Math.round((session.correct / session.total) * 100);
    return (
      <>
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-8 w-full">
          <div className="bg-white border border-[var(--border)] rounded-xl p-8 text-center mb-6">
            <div className="text-5xl mb-2">
              {accuracy >= 80 ? "🎉" : accuracy >= 50 ? "📚" : "💪"}
            </div>
            <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">
              Сессия завершена
            </h1>
            <div className="grid grid-cols-3 gap-4 my-6">
              <div>
                <div className="text-2xl font-bold text-[var(--accent-blue)]">
                  {session.total}
                </div>
                <p className="text-xs text-[var(--foreground-muted)]">Ответов</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-[var(--accent-vermilion)]">
                  {accuracy}%
                </div>
                <p className="text-xs text-[var(--foreground-muted)]">Точность</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-[var(--accent-success)]">
                  {session.bestStreak}
                </div>
                <p className="text-xs text-[var(--foreground-muted)]">Лучший streak</p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-sm font-medium text-[var(--foreground)] mb-3">
              Состояние весов после сессии:
            </p>
            <HeatMap weights={weightsMap} compact />
          </div>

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

  // ---- RUNNING SCREEN ----
  if (phase === "running" && question) {
    const currentWeight = weightsMap[question.target.id];
    const sessionAccuracy =
      session.total === 0 ? 0 : Math.round((session.correct / session.total) * 100);
    const correctIdx = question.options.findIndex((o) => o.id === question.target.id);

    return (
      <>
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-6 w-full">
          {/* Top bar: streak + accuracy + stop */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1">
                <span className="text-[var(--foreground-muted)]">Streak:</span>
                <span className="font-bold text-[var(--accent-vermilion)] text-lg">
                  {session.sessionStreak}
                </span>
              </div>
              <div className="w-px h-4 bg-[var(--border)]" />
              <div className="flex items-center gap-1">
                <span className="text-[var(--foreground-muted)]">Точность:</span>
                <span className="font-bold text-[var(--foreground)]">{sessionAccuracy}%</span>
              </div>
              <div className="w-px h-4 bg-[var(--border)]" />
              <div className="flex items-center gap-1">
                <span className="text-[var(--foreground-muted)]">Ответов:</span>
                <span className="font-bold text-[var(--foreground)]">{session.total}</span>
              </div>
            </div>
            <button
              onClick={stopSession}
              className="px-3 py-1.5 text-sm rounded-md border border-[var(--vermilion)] text-[var(--vermilion)] hover:bg-[var(--vermilion)] hover:text-white"
            >
              ⏹ Стоп
            </button>
          </div>

          {/* Sparkline of last 20 answers */}
          <Sparkline recent={session.recent} />

          {/* Weight bar of current grapheme */}
          {currentWeight && (
            <div className="mb-6">
              <div className="flex justify-between text-xs text-[var(--foreground-muted)] mb-1">
                <span>
                  Вес графемы: <strong className="text-[var(--foreground)]">{currentWeight.weight}</strong>/{MAX_WEIGHT}
                </span>
                <span>
                  Streak по графеме: <strong className="text-[var(--foreground)]">{currentWeight.correctStreak}</strong>/{STREAK_THRESHOLD}
                  {currentWeight.mastered && (
                    <span className="ml-2 text-[var(--accent-success)] font-semibold">✓ Освоена</span>
                  )}
                </span>
              </div>
              <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden flex">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${(currentWeight.weight / MAX_WEIGHT) * 100}%`,
                    backgroundColor: weightToColor(currentWeight),
                  }}
                />
              </div>
            </div>
          )}

          {/* Question card */}
          <div className="bg-white border border-[var(--border)] rounded-xl p-8 mb-6 text-center">
            <p className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] mb-4">
              {question.direction === "a"
                ? "Напиши романизацию этого символа"
                : "Выбери символ для этой романизации"}
            </p>
            {question.direction === "a" ? (
              <div className="text-9xl font-hangul text-[var(--foreground)] leading-none">
                {question.target.char}
              </div>
            ) : (
              <div className="text-7xl font-bold text-[var(--accent-blue)] font-mono lowercase">
                {question.target.romanization || "(пусто)"}
              </div>
            )}
          </div>

          {/* Answer area */}
          {answerMode === "buttons" ? (
            <div className="grid grid-cols-2 gap-3 mb-6">
              {question.options.map((opt, idx) => {
                let cls =
                  "bg-white border-[var(--border)] hover:bg-[var(--accent-rose)]/30 text-[var(--foreground)]";
                if (answered) {
                  if (idx === correctIdx) {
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
                    onClick={() => handleButtonAnswer(idx)}
                    disabled={answered}
                    className={`p-6 rounded-lg border-2 text-center flex flex-col items-center justify-center ${cls}`}
                  >
                    {question.direction === "a" ? (
                      <span className="text-3xl font-bold font-mono lowercase">
                        {opt.romanization || "(пусто)"}
                      </span>
                    ) : (
                      <span className="text-5xl font-hangul text-[var(--foreground)]">
                        {opt.char}
                      </span>
                    )}
                    {answered && idx === correctIdx && (
                      <span className="mt-2 text-xs text-[var(--accent-success)] font-semibold">
                        ✓ Правильно
                      </span>
                    )}
                    {answered && idx === selectedIdx && idx !== correctIdx && (
                      <span className="mt-2 text-xs text-[var(--accent-vermilion)] font-semibold">
                        ✗ Ваш ответ
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mb-6">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleInputSubmit();
                    }
                  }}
                  disabled={answered}
                  autoFocus
                  placeholder={question.direction === "a" ? "Введите романизацию..." : "Введите символ..."}
                  className="flex-1 px-4 py-4 text-lg rounded-md border border-[var(--border)] bg-white focus:outline-none focus:border-[var(--accent-blue)] font-mono"
                />
                {!answered && (
                  <button
                    onClick={handleInputSubmit}
                    className="px-6 py-4 rounded-md bg-[var(--accent-blue)] text-white font-medium hover:bg-[var(--foreground)]"
                  >
                    Enter ↵
                  </button>
                )}
              </div>
              {answered && (
                <div className={`mt-3 p-3 rounded-md border-l-4 ${
                  wasCorrect
                    ? "bg-[var(--accent-success)]/10 border-[var(--accent-success)]"
                    : "bg-[var(--accent-vermilion)]/10 border-[var(--accent-vermilion)]"
                }`}>
                  <p className="text-sm text-[var(--foreground)]">
                    <span className="font-bold">{wasCorrect ? "Верно!" : "Неверно."}</span>{" "}
                    Правильный ответ:{" "}
                    <span className="font-bold font-mono">
                      {question.direction === "a"
                        ? question.target.romanization || "(пусто)"
                        : question.target.char}
                    </span>
                    {currentWeight && currentWeight.weight > 0 && (
                      <span className="ml-2 text-[var(--foreground-muted)]">
                        (вес: {currentWeight.weight})
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Feedback (for buttons mode) */}
          {answered && answerMode === "buttons" && (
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
                <span className="font-hangul text-lg">{question.target.char}</span> ={" "}
                <span className="font-mono font-bold">
                  {question.target.romanization || "(пусто)"}
                </span>
                {question.target.name && (
                  <> — {question.target.name.ru}</>
                )}
                {currentWeight && currentWeight.weight > 0 && (
                  <span className="ml-2 text-[var(--foreground-muted)]">
                    (вес: {currentWeight.weight})
                  </span>
                )}
              </p>
            </div>
          )}

          {/* Next button */}
          {answered && (
            <button
              onClick={advance}
              className="w-full py-3 rounded-md bg-[var(--accent-blue)] text-white font-medium hover:bg-[var(--foreground)]"
              autoFocus
            >
              Следующая графема → <span className="text-xs opacity-70">(Enter)</span>
            </button>
          )}

          {/* Heat map at the bottom */}
          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs text-[var(--foreground-muted)] mb-2 uppercase tracking-wider">
              Теплокарта весов ({ALL_GRAPHEMES.length} графем)
            </p>
            <HeatMap weights={weightsMap} compact />
          </div>
        </main>
      </>
    );
  }

  return null;
}

// ============================================================================
// Subcomponents
// ============================================================================

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
      <span className="text-sm font-medium text-[var(--foreground)] sm:w-32 flex-shrink-0">
        {label}
      </span>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function PillGroup<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="flex gap-2 flex-wrap">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
            value === opt.value
              ? "bg-[var(--accent-blue)] text-white border-[var(--accent-blue)]"
              : "bg-white text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent-rose)]/30"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function Sparkline({ recent }: { recent: boolean[] }) {
  if (recent.length === 0) {
    return (
      <div className="h-8 mb-4 flex items-center text-xs text-[var(--foreground-muted)]">
        Пока нет ответов в этой сессии
      </div>
    );
  }
  // Render last 20 as small bars
  const items = [...recent];
  while (items.length < 20) items.unshift(false); // pad with false (won't be rendered as "wrong" — we use opacity)

  return (
    <div className="flex items-end gap-0.5 h-8 mb-4">
      {items.map((correct, i) => {
        // For padded entries (before session start), render as empty
        const isPadding = i < 20 - recent.length;
        return (
          <div
            key={i}
            className="flex-1 h-full rounded-sm"
            style={{
              backgroundColor: isPadding
                ? "transparent"
                : correct
                  ? "var(--accent-success)"
                  : "var(--accent-vermilion)",
              opacity: isPadding ? 0 : 0.85,
              minHeight: "4px",
            }}
            title={isPadding ? "" : correct ? "Верно" : "Неверно"}
          />
        );
      })}
    </div>
  );
}

function HeatMap({
  weights,
  compact = false,
}: {
  weights: Record<string, WeightedGrapheme>;
  compact?: boolean;
}) {
  return (
    <div
      className={`grid gap-1.5 ${
        compact ? "grid-cols-8 sm:grid-cols-10" : "grid-cols-8 sm:grid-cols-10"
      }`}
    >
      {ALL_GRAPHEMES.map((g) => {
        const w = weights[g.id];
        const color = w ? weightToColor(w) : "#e6e0d8";
        const weight = w?.weight ?? 0;
        const mastered = w?.mastered ?? false;
        const seen = w?.totalSeen ?? 0;
        return (
          <div
            key={g.id}
            className="aspect-square rounded flex flex-col items-center justify-center text-center"
            style={{ backgroundColor: color, color: weight > 4 ? "#fff" : "var(--foreground)" }}
            title={`${g.char} (${g.romanization || "—"}) — вес: ${weight}, просмотрено: ${seen}${mastered ? ", освоена" : ""}`}
          >
            <span className={`font-hangul ${compact ? "text-sm" : "text-base"} leading-none`}>
              {g.char}
            </span>
            {!compact && (
              <span className="text-[9px] mt-0.5 opacity-80">
                {mastered ? "✓" : weight > 0 ? weight : ""}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
