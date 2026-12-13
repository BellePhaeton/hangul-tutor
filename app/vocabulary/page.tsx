"use client";

import { useState, useMemo, useEffect } from "react";
import Header from "../../components/Header";
import {
  WORDS,
  CATEGORIES,
  getCategoryMeta,
} from "../../lib/data/words";
import { WordCategory } from "../../lib/types";
import { useWordMastery } from "../../lib/store/word-mastery";

export default function VocabularyPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const [activeCategory, setActiveCategory] = useState<WordCategory | "all">(
    "all"
  );
  const [search, setSearch] = useState("");
  const masteryMap = useWordMastery((s) => s.mastery);

  const filtered = useMemo(() => {
    const lower = search.trim().toLowerCase();
    return WORDS.filter((w) => {
      if (activeCategory !== "all" && w.category !== activeCategory) return false;
      if (!lower) return true;
      return (
        w.hangul.includes(lower) ||
        w.romanization.toLowerCase().includes(lower) ||
        w.translations.ru.toLowerCase().includes(lower) ||
        w.translations.en.toLowerCase().includes(lower)
      );
    });
  }, [activeCategory, search]);

  // Group by category when "all" is selected
  const grouped = useMemo(() => {
    if (activeCategory !== "all") return null;
    const map = {} as Record<WordCategory, typeof WORDS>;
    for (const cat of CATEGORIES) {
      map[cat.id] = filtered.filter((w) => w.category === cat.id);
    }
    return map;
  }, [filtered, activeCategory]);

  const counts = useMemo(() => {
    const c = {} as Record<WordCategory, number>;
    for (const cat of CATEGORIES) {
      c[cat.id] = WORDS.filter((w) => w.category === cat.id).length;
    }
    return c;
  }, []);

  const speak = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ko-KR";
    u.rate = 0.8;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  return (
    <>
      <Header />
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          Словарь
        </h1>
        <p className="text-[var(--foreground-muted)] mb-6">
          {WORDS.length} слов по {CATEGORIES.length} темам. Нажми на слово,
          чтобы услышать произношение.
        </p>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск: хангыль, романизация или перевод..."
            className="w-full px-4 py-2.5 rounded-md border border-[var(--border)] bg-white focus:outline-none focus:border-[var(--accent-blue)] text-sm"
          />
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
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
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
                activeCategory === cat.id
                  ? "bg-[var(--accent-blue)] text-white border-[var(--accent-blue)]"
                  : "bg-white text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent-rose)]/30"
              }`}
            >
              {cat.icon} {cat.ru} ({counts[cat.id]})
            </button>
          ))}
        </div>

        {/* Word list */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-dashed border-[var(--border)] rounded-lg p-8 text-center">
            <p className="text-[var(--foreground-muted)]">Ничего не найдено</p>
          </div>
        ) : grouped ? (
          // Grouped view (all categories)
          <div className="space-y-8">
            {CATEGORIES.map((cat) => {
              const words = grouped[cat.id];
              if (words.length === 0) return null;
              return (
                <section key={cat.id}>
                  <h2 className="text-sm uppercase tracking-wider text-[var(--foreground-muted)] mb-3 font-semibold">
                    {cat.icon} {cat.ru} ({words.length})
                  </h2>
                  <WordGrid
                    words={words}
                    masteryMap={masteryMap}
                    hydrated={hydrated}
                    onSpeak={speak}
                  />
                </section>
              );
            })}
          </div>
        ) : (
          // Single category view
          <WordGrid
            words={filtered}
            masteryMap={masteryMap}
            hydrated={hydrated}
            onSpeak={speak}
          />
        )}
      </main>
    </>
  );
}

function WordGrid({
  words,
  masteryMap,
  hydrated,
  onSpeak,
}: {
  words: typeof WORDS;
  masteryMap: Record<string, { masteryScore: number; status: string; totalSeen: number }>;
  hydrated: boolean;
  onSpeak: (text: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
      {words.map((w) => {
        const m = masteryMap[w.id];
        const score = m?.masteryScore ?? 0;
        const seen = m?.totalSeen ?? 0;
        return (
          <div
            key={w.id}
            className="bg-white border border-[var(--border)] rounded-md p-3 flex items-center gap-3 hover:border-[var(--accent-blue)] transition-colors"
          >
            <button
              onClick={() => onSpeak(w.hangul)}
              className="text-2xl font-hangul text-[var(--foreground)] hover:text-[var(--accent-blue)] flex-shrink-0"
              title="Произнести"
            >
              {w.hangul}
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[var(--foreground-muted)] font-mono">
                {w.romanization}
              </p>
              <p className="text-sm text-[var(--foreground)] truncate">
                {w.translations.ru}
              </p>
            </div>
            {hydrated && seen > 0 && (
              <div className="flex-shrink-0 text-right">
                <div className="text-[10px] text-[var(--foreground-muted)]">
                  {score}/100
                </div>
                <div className="w-12 h-1 bg-[var(--border)] rounded-full overflow-hidden">
                  <div
                    className="h-full"
                    style={{
                      width: `${score}%`,
                      backgroundColor:
                        score >= 80
                          ? "var(--accent-success)"
                          : score >= 30
                            ? "var(--accent-warning)"
                            : "var(--accent-vermilion)",
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
