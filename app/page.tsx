"use client";

import Link from "next/link";
import Header from "../components/Header";
import { useProgress, useLearnedCount, useTotalAccuracy } from "../lib/store/progress";
import { ALL_GRAPHEMES, CONSONANTS, VOWELS } from "../lib/data/graphemes";

export default function HomePage() {
  const { learned, total } = useLearnedCount();
  const accuracy = useTotalAccuracy();
  const language = useProgress((s) => s.settings.language);

  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center">
          <div className="text-7xl sm:text-9xl font-hangul text-[var(--accent-vermilion)] mb-4">
            한글
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-[var(--foreground)] mb-4">
            Hangul Tutor
          </h1>
          <p className="text-lg sm:text-xl text-[var(--foreground-muted)] max-w-2xl mx-auto mb-8">
            Изучай корейский алфавит с нуля — {CONSONANTS.length} согласных и{" "}
            {VOWELS.length} гласных. Ассоциируй графему со звуком и
            романизацией, чтобы идти дальше.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/alphabet"
              className="px-6 py-3 rounded-md bg-[var(--accent-blue)] text-white font-medium hover:bg-[var(--foreground)]"
            >
              Изучить алфавит →
            </Link>
            <Link
              href="/practice/recognition"
              className="px-6 py-3 rounded-md bg-white border border-[var(--accent-blue)] text-[var(--accent-blue)] font-medium hover:bg-[var(--accent-rose)]/30"
            >
              Начать упражнение
            </Link>
          </div>
        </section>

        {/* Progress overview */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[var(--border)] rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-[var(--accent-blue)]">
                {learned}
                <span className="text-lg text-[var(--foreground-muted)]">/{total}</span>
              </div>
              <p className="text-sm text-[var(--foreground-muted)] mt-1">
                Изучено графем
              </p>
            </div>
            <div className="bg-white border border-[var(--border)] rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-[var(--accent-vermilion)]">
                {accuracy}%
              </div>
              <p className="text-sm text-[var(--foreground-muted)] mt-1">
                Точность ответов
              </p>
            </div>
            <div className="bg-white border border-[var(--border)] rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-[var(--accent-success)]">
                {ALL_GRAPHEMES.length}
              </div>
              <p className="text-sm text-[var(--foreground-muted)] mt-1">
                Всего графем в базе
              </p>
            </div>
          </div>
        </section>

        {/* Feature cards */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="text-2xl font-bold text-[var(--foreground)] mb-6">
            Что внутри
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FeatureCard
              title="Алфавит"
              description="Все 40 графем хангыля: базовые, придыхательные, напряжённые согласные и гласные с дифтонгами."
              href="/alphabet"
              cta="Открыть алфавит"
              char="ㄱ"
              color="rose"
            />
            <FeatureCard
              title="Упражнения"
              description="Распознавание символов: графема → романизация и обратно. Тренируй ассоциативную связь."
              href="/practice/recognition"
              cta="Начать практику"
              char="ㅏ"
              color="teal"
            />
            <FeatureCard
              title="Прогресс"
              description="Отмечай выученные графемы. Статистика хранится локально в браузере."
              href="/progress"
              cta="Посмотреть прогресс"
              char="ㅎ"
              color="blue"
            />
          </div>
        </section>

        {/* How to learn */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 text-center">
          <h2 className="text-2xl font-bold text-[var(--foreground)] mb-6">
            Как заниматься
          </h2>
          <ol className="space-y-4 text-left">
            <Step
              n={1}
              title="Изучи алфавит"
              text="Пройди по согласным и гласным. Открывай карточки, слушай произношение, отмечай как изученное."
            />
            <Step
              n={2}
              title="Практикуй распознавание"
              text="Проходи упражнения на сопоставление графемы и романизации до 90% точности."
            />
            <Step
              n={3}
              title="Закрепляй и расширяй"
              text="Возвращайся для повторения. Позже появятся упражнения на слоги, письмо и слова."
            />
          </ol>
        </section>

        <footer className="border-t border-[var(--border)] py-6 mt-12">
          <p className="text-center text-sm text-[var(--foreground-muted)]">
            Hangul Tutor · Открытый проект · MIT License
          </p>
        </footer>
      </main>
    </>
  );
}

function FeatureCard({
  title,
  description,
  href,
  cta,
  char,
  color,
}: {
  title: string;
  description: string;
  href: string;
  cta: string;
  char: string;
  color: "rose" | "teal" | "blue";
}) {
  const bgClass =
    color === "rose"
      ? "bg-[var(--accent-rose)]/20"
      : color === "teal"
        ? "bg-[var(--accent-teal)]/20"
        : "bg-[var(--accent-blue)]/15";
  return (
    <div className="bg-white border border-[var(--border)] rounded-lg p-6 flex flex-col">
      <div
        className={`w-14 h-14 rounded-md flex items-center justify-center ${bgClass} mb-4`}
      >
        <span className="text-3xl font-hangul text-[var(--foreground)]">{char}</span>
      </div>
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-2">{title}</h3>
      <p className="text-sm text-[var(--foreground-muted)] flex-1">{description}</p>
      <Link
        href={href}
        className="mt-4 text-sm font-medium text-[var(--accent-blue)] hover:text-[var(--accent-vermilion)]"
      >
        {cta} →
      </Link>
    </div>
  );
}

function Step({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <li className="flex gap-4">
      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent-vermilion)] text-white flex items-center justify-center font-bold text-sm">
        {n}
      </span>
      <div>
        <p className="font-semibold text-[var(--foreground)]">{title}</p>
        <p className="text-sm text-[var(--foreground-muted)]">{text}</p>
      </div>
    </li>
  );
}
