"use client";

import Link from "next/link";
import Header from "../../components/Header";

const EXERCISES = [
  {
    id: "recognition",
    title: "Распознавание графем",
    description:
      "Показывается графема — выбери правильную романизацию из 4 вариантов. И обратное: романизация → выбор графемы.",
    href: "/practice/recognition",
    char: "ㄱ",
    color: "rose",
    status: "Доступно",
  },
  {
    id: "ring",
    title: "Кольцевая тренировка",
    description:
      "Бесконечная тренировка с весами: ошибаешься — графема появляется чаще. Пять правильных подряд гасят вес. Веса сохраняются между сессиями.",
    href: "/practice/ring",
    char: "🔄",
    color: "vermilion",
    status: "Доступно",
  },
  {
    id: "audio",
    title: "Аудио-тренировка",
    description:
      "Слушай произношение (через синтез речи браузера) и выбери соответствующую графему. Зависит от наличия корейского голоса в системе.",
    href: "/practice",
    char: "🔊",
    color: "teal",
    status: "Скоро",
  },
  {
    id: "syllables",
    title: "Слоговая тренировка",
    description:
      "Разбирай слоги на компоненты (initial + medial + final) и собирай их обратно. 4 уровня сложности: от простых CV до CVCC с двойными финалями. Режим Auto динамически меняет сложность.",
    href: "/practice/syllables",
    char: "가",
    color: "blue",
    status: "Доступно",
  },
  {
    id: "words",
    title: "Тренировка слов",
    description:
      "180+ слов по 10 темам: еда, семья, числа, природа, действия и др. Хангыль ↔ перевод, хангыль → RR. Mastery по каждому слову.",
    href: "/practice/words",
    char: "📖",
    color: "blue",
    status: "Доступно",
  },
  {
    id: "writing",
    title: "Письмо от руки",
    description:
      "Нарисуй графему на canvas мышью или пальцем. Сравнение с эталоном по ключевым точкам.",
    href: "/practice",
    char: "✎",
    color: "vermilion",
    status: "Скоро",
  },
];

export default function PracticePage() {
  return (
    <>
      <Header />
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          Упражнения
        </h1>
        <p className="text-[var(--foreground-muted)] mb-8">
          Выбери тип упражнения для тренировки ассоциаций «графема ↔ звук ↔
          романизация».
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EXERCISES.map((ex) => {
            const bgClass =
              ex.color === "rose"
                ? "bg-[var(--accent-rose)]/20"
                : ex.color === "teal"
                  ? "bg-[var(--accent-teal)]/20"
                  : ex.color === "blue"
                    ? "bg-[var(--accent-blue)]/15"
                    : "bg-[var(--accent-vermilion)]/15";
            const isAvailable = ex.status === "Доступно";
            return (
              <div
                key={ex.id}
                className={`bg-white border rounded-lg p-6 flex gap-4 ${
                  isAvailable
                    ? "border-[var(--border)]"
                    : "border-dashed border-[var(--border)] opacity-70"
                }`}
              >
                <div
                  className={`flex-shrink-0 w-14 h-14 rounded-md flex items-center justify-center ${bgClass}`}
                >
                  <span className="text-2xl font-hangul text-[var(--foreground)]">
                    {ex.char}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-[var(--foreground)]">
                      {ex.title}
                    </h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${
                        isAvailable
                          ? "bg-[var(--accent-success)]/20 text-[var(--accent-success)]"
                          : "bg-[var(--border)] text-[var(--foreground-muted)]"
                      }`}
                    >
                      {ex.status}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--foreground-muted)] mb-3">
                    {ex.description}
                  </p>
                  {isAvailable ? (
                    <Link
                      href={ex.href}
                      className="text-sm font-medium text-[var(--accent-blue)] hover:text-[var(--accent-vermilion)]"
                    >
                      Начать →
                    </Link>
                  ) : (
                    <span className="text-sm text-[var(--foreground-muted)]">
                      В разработке
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
