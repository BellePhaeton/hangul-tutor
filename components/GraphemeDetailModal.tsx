"use client";

import { useState } from "react";
import { Grapheme } from "../lib/types";
import { getWordsForGrapheme } from "../lib/data/words";
import { useProgress } from "../lib/store/progress";
import { SUBCATEGORY_LABELS } from "../lib/data/graphemes";

interface GraphemeDetailModalProps {
  grapheme: Grapheme | null;
  onClose: () => void;
}

export default function GraphemeDetailModal({
  grapheme,
  onClose,
}: GraphemeDetailModalProps) {
  const markLearned = useProgress((s) => s.markGraphemeLearned);
  const unmarkLearned = useProgress((s) => s.unmarkGraphemeLearned);
  const isLearned = useProgress((s) =>
    grapheme ? s.learnedGraphemes.includes(grapheme.id) : false
  );
  const [speaking, setSpeaking] = useState(false);

  if (!grapheme) return null;

  const words = getWordsForGrapheme(grapheme.id);
  const subcatLabel = SUBCATEGORY_LABELS[grapheme.subcategory];

  const speak = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    setSpeaking(true);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ko-KR";
    u.rate = 0.7;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] mb-1">
              {subcatLabel.ru}
            </p>
            <h2 className="text-2xl font-bold text-[var(--foreground)]">
              {grapheme.name?.ru ?? "Графема"}
            </h2>
            {grapheme.name && (
              <p className="text-sm text-[var(--foreground-muted)]">
                {grapheme.name.ko} · {grapheme.name.en}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-[var(--foreground-muted)] hover:text-[var(--foreground)] text-2xl leading-none"
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>

        {/* Large character display */}
        <div className="flex flex-col items-center py-6 bg-[var(--accent-rose)]/10 rounded-lg mb-6">
          <div className="text-8xl font-hangul text-[var(--foreground)] leading-none">
            {grapheme.char}
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="text-center">
              <p className="text-xs text-[var(--foreground-muted)]">Романизация</p>
              <p className="text-xl font-bold text-[var(--accent-blue)]">
                {grapheme.romanization || "—"}
              </p>
            </div>
            <div className="w-px h-8 bg-[var(--border)]" />
            <div className="text-center">
              <p className="text-xs text-[var(--foreground-muted)]">Штрихов</p>
              <p className="text-xl font-bold text-[var(--accent-blue)]">
                {grapheme.strokeCount}
              </p>
            </div>
            <button
              onClick={() => speak(grapheme.char)}
              disabled={speaking}
              className="ml-2 px-3 py-2 rounded-md bg-[var(--accent-teal)]/30 hover:bg-[var(--accent-teal)]/50 text-sm font-medium border border-[var(--accent-teal)]"
              title="Произнести (если в системе есть корейский голос)"
            >
              {speaking ? "▶…" : "🔊"}
            </button>
          </div>
        </div>

        {/* Sound description */}
        <div className="mb-4">
          <p className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] mb-1">
            Произношение
          </p>
          <p className="text-base text-[var(--foreground)]">{grapheme.sound}</p>
        </div>

        {/* Notes */}
        {grapheme.notes && (
          <div className="mb-4 p-3 bg-[var(--accent-teal)]/10 rounded-md border-l-4 border-[var(--accent-teal)]">
            <p className="text-sm text-[var(--foreground)]">{grapheme.notes.ru}</p>
          </div>
        )}

        {/* Example words */}
        {words.length > 0 && (
          <div className="mb-6">
            <p className="text-xs uppercase tracking-wider text-[var(--foreground-muted)] mb-2">
              Примеры слов
            </p>
            <div className="space-y-2">
              {words.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between p-3 bg-white border border-[var(--border)] rounded-md"
                >
                  <div>
                    <button
                      onClick={() => speak(w.hangul)}
                      className="text-xl font-hangul text-[var(--foreground)] hover:text-[var(--accent-blue)]"
                    >
                      {w.hangul}
                    </button>
                    <p className="text-xs text-[var(--foreground-muted)]">
                      {w.romanization} — {w.translations.ru}
                    </p>
                  </div>
                  <span className="text-sm text-[var(--accent-vermilion)]">🔊</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mark as learned */}
        <button
          onClick={() =>
            isLearned ? unmarkLearned(grapheme.id) : markLearned(grapheme.id)
          }
          className={`w-full py-3 rounded-md font-medium ${
            isLearned
              ? "bg-[var(--accent-success)] text-white"
              : "bg-[var(--accent-blue)] text-white hover:bg-[var(--foreground)]"
          }`}
        >
          {isLearned ? "✓ Изучено" : "Отметить как изученное"}
        </button>
      </div>
    </div>
  );
}
