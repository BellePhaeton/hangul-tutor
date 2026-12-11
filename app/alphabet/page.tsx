"use client";

import { useState } from "react";
import Header from "../../components/Header";
import GraphemeCard from "../../components/GraphemeCard";
import GraphemeDetailModal from "../../components/GraphemeDetailModal";
import {
  CONSONANTS,
  VOWELS,
  SUBCATEGORY_LABELS,
} from "../../lib/data/graphemes";
import { Grapheme } from "../../lib/types";

type Tab = "consonants" | "vowels";

export default function AlphabetPage() {
  const [tab, setTab] = useState<Tab>("consonants");
  const [selected, setSelected] = useState<Grapheme | null>(null);

  const list = tab === "consonants" ? CONSONANTS : VOWELS;

  // Group by subcategory
  const groups = list.reduce<Record<string, Grapheme[]>>((acc, g) => {
    if (!acc[g.subcategory]) acc[g.subcategory] = [];
    acc[g.subcategory].push(g);
    return acc;
  }, {});

  return (
    <>
      <Header />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          Алфавит хангыля
        </h1>
        <p className="text-[var(--foreground-muted)] mb-6">
          Нажми на графему, чтобы увидеть детали: романизацию, произношение,
          примеры слов.
        </p>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-white border border-[var(--border)] rounded-md w-fit mb-6">
          <button
            onClick={() => setTab("consonants")}
            className={`px-4 py-2 rounded text-sm font-medium ${
              tab === "consonants"
                ? "bg-[var(--accent-blue)] text-white"
                : "text-[var(--foreground)] hover:bg-[var(--accent-rose)]/30"
            }`}
          >
            Согласные ({CONSONANTS.length})
          </button>
          <button
            onClick={() => setTab("vowels")}
            className={`px-4 py-2 rounded text-sm font-medium ${
              tab === "vowels"
                ? "bg-[var(--accent-blue)] text-white"
                : "text-[var(--foreground)] hover:bg-[var(--accent-rose)]/30"
            }`}
          >
            Гласные ({VOWELS.length})
          </button>
        </div>

        {/* Groups */}
        <div className="space-y-8">
          {Object.entries(groups).map(([subcat, graphemes]) => {
            const label = SUBCATEGORY_LABELS[subcat];
            return (
              <section key={subcat}>
                <h2 className="text-sm uppercase tracking-wider text-[var(--foreground-muted)] mb-3 font-semibold">
                  {label?.ru ?? subcat}
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-10 gap-2 sm:gap-3">
                  {graphemes.map((g) => (
                    <GraphemeCard
                      key={g.id}
                      grapheme={g}
                      onClick={() => setSelected(g)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      <GraphemeDetailModal
        grapheme={selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
