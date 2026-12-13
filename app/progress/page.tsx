"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "../../components/Header";
import { useProgress } from "../../lib/store/progress";
import { ALL_GRAPHEMES, getGraphemeById } from "../../lib/data/graphemes";
import { ExerciseStats, ExerciseType } from "../../lib/types";

const EXERCISE_LABELS: Record<ExerciseType, { ru: string; char: string }> = {
  "recognition-a": { ru: "Распознавание A (символ → RR)", char: "ㄱ→g" },
  "recognition-b": { ru: "Распознавание B (RR → символ)", char: "g→ㄱ" },
  ring: { ru: "Кольцевая тренировка (бесконечная)", char: "🔄" },
  audio: { ru: "Аудио", char: "🔊" },
  syllables: { ru: "Слоги", char: "가" },
  writing: { ru: "Письмо", char: "✎" },
  words: { ru: "Тренировка слов", char: "📖" },
};

export default function ProgressPage() {
  const state = useProgress();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <>
        <Header />
        <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full">
          <p className="text-[var(--foreground-muted)]">Загрузка прогресса…</p>
        </main>
      </>
    );
  }

  const learnedGraphemes = state.learnedGraphemes
    .map((id) => getGraphemeById(id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  const totalAnswers = Object.values(state.stats).reduce(
    (acc, s: ExerciseStats | undefined) => acc + (s ? s.correct + s.wrong : 0),
    0
  );
  const totalCorrect = Object.values(state.stats).reduce(
    (acc, s: ExerciseStats | undefined) => acc + (s?.correct ?? 0),
    0
  );
  const accuracy =
    totalAnswers === 0 ? 0 : Math.round((totalCorrect / totalAnswers) * 100);

  return (
    <>
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          Прогресс
        </h1>
        <p className="text-[var(--foreground-muted)] mb-8">
          Хранится локально в браузере (localStorage). Не передаётся на сервер.
        </p>

        {/* Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            value={`${state.learnedGraphemes.length}/${ALL_GRAPHEMES.length}`}
            label="Изучено графем"
            color="blue"
          />
          <StatCard
            value={`${accuracy}%`}
            label={`Точность (${totalCorrect}/${totalAnswers})`}
            color="vermilion"
          />
          <StatCard
            value={state.achievements.length.toString()}
            label="Достижений"
            color="success"
          />
        </div>

        {/* Per-exercise stats */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-3">
            Статистика по упражнениям
          </h2>
          <div className="bg-white border border-[var(--border)] rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[var(--accent-rose)]/20">
                <tr>
                  <th className="text-left p-3 font-medium text-[var(--foreground)]">
                    Упражнение
                  </th>
                  <th className="text-center p-3 font-medium text-[var(--foreground)]">
                    Верно
                  </th>
                  <th className="text-center p-3 font-medium text-[var(--foreground)]">
                    Ошибок
                  </th>
                  <th className="text-center p-3 font-medium text-[var(--foreground)]">
                    Точность
                  </th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(EXERCISE_LABELS) as ExerciseType[]).map((type) => {
                  const s = state.stats[type];
                  const total = s ? s.correct + s.wrong : 0;
                  const acc = total === 0 ? 0 : Math.round((s!.correct / total) * 100);
                  return (
                    <tr
                      key={type}
                      className="border-t border-[var(--border)]"
                    >
                      <td className="p-3">
                        <span className="font-hangul text-base text-[var(--accent-vermilion)] mr-2">
                          {EXERCISE_LABELS[type].char}
                        </span>
                        {EXERCISE_LABELS[type].ru}
                      </td>
                      <td className="text-center p-3 text-[var(--accent-success)] font-semibold">
                        {s?.correct ?? 0}
                      </td>
                      <td className="text-center p-3 text-[var(--accent-vermilion)] font-semibold">
                        {s?.wrong ?? 0}
                      </td>
                      <td className="text-center p-3 font-bold text-[var(--foreground)]">
                        {s ? `${acc}%` : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Learned graphemes */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-3">
            Выученные графемы ({learnedGraphemes.length})
          </h2>
          {learnedGraphemes.length === 0 ? (
            <div className="bg-white border border-dashed border-[var(--border)] rounded-lg p-8 text-center">
              <p className="text-[var(--foreground-muted)] mb-3">
                Пока ничего не изучено.
              </p>
              <Link
                href="/alphabet"
                className="text-[var(--accent-blue)] font-medium hover:underline"
              >
                Начать с алфавита →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
              {learnedGraphemes.map((g) => (
                <div
                  key={g.id}
                  className="bg-white border border-[var(--accent-success)]/40 rounded-md p-3 text-center"
                >
                  <div className="text-2xl font-hangul text-[var(--foreground)]">
                    {g.char}
                  </div>
                  <div className="text-xs text-[var(--foreground-muted)] mt-1">
                    {g.romanization || "—"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Reset */}
        <section className="bg-white border border-[var(--border)] rounded-lg p-6">
          <h2 className="text-lg font-bold text-[var(--foreground)] mb-2">
            Сброс прогресса
          </h2>
          <p className="text-sm text-[var(--foreground-muted)] mb-3">
            Удалить всю статистику и выученные графемы. Действие необратимо.
          </p>
          <button
            onClick={() => {
              if (
                confirm(
                  "Точно сбросить весь прогресс? Это действие необратимо."
                )
              ) {
                state.reset();
              }
            }}
            className="px-4 py-2 rounded-md bg-white border border-[var(--accent-vermilion)] text-[var(--accent-vermilion)] font-medium hover:bg-[var(--accent-vermilion)] hover:text-white"
          >
            Сбросить
          </button>
        </section>
      </main>
    </>
  );
}

function StatCard({
  value,
  label,
  color,
}: {
  value: string;
  label: string;
  color: "blue" | "vermilion" | "success";
}) {
  const colorClass =
    color === "blue"
      ? "text-[var(--accent-blue)]"
      : color === "vermilion"
        ? "text-[var(--accent-vermilion)]"
        : "text-[var(--accent-success)]";
  return (
    <div className="bg-white border border-[var(--border)] rounded-lg p-6 text-center">
      <div className={`text-3xl font-bold ${colorClass}`}>{value}</div>
      <p className="text-sm text-[var(--foreground-muted)] mt-1">{label}</p>
    </div>
  );
}
