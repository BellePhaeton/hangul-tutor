"use client";

import { Grapheme } from "../lib/types";
import { useMastery } from "../lib/store/mastery";

interface GraphemeCardProps {
  grapheme: Grapheme;
  onClick?: () => void;
}

export default function GraphemeCard({ grapheme, onClick }: GraphemeCardProps) {
  const mastery = useMastery((s) => s.mastery[grapheme.id]);
  const score = mastery?.masteryScore ?? 0;
  const status = mastery?.status ?? "new";
  const seen = mastery?.totalSeen ?? 0;

  // Border color based on status
  const borderClass =
    status === "mastered"
      ? "border-[var(--accent-success)]"
      : status === "reviewing"
        ? "border-[var(--accent-blue)]"
        : status === "learning"
          ? "border-[var(--accent-vermilion)]"
          : "border-[var(--border)]";

  return (
    <button
      onClick={onClick}
      className={`grapheme-card relative flex flex-col items-center justify-center p-4 rounded-lg border bg-white ${borderClass} aspect-square`}
    >
      {status === "mastered" && (
        <span className="absolute top-1 right-1.5 text-[10px] text-[var(--accent-success)] font-bold">
          ✓
        </span>
      )}
      <span className="text-4xl sm:text-5xl font-hangul text-[var(--foreground)] leading-none">
        {grapheme.char}
      </span>
      <span className="mt-2 text-sm text-[var(--foreground-muted)] font-medium">
        {grapheme.romanization || "—"}
      </span>
      {/* Mastery progress bar */}
      {seen > 0 && (
        <div className="absolute bottom-1 left-2 right-2 h-1 bg-[var(--border)] rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${score}%`,
              backgroundColor:
                status === "mastered"
                  ? "var(--accent-success)"
                  : status === "reviewing"
                    ? "var(--accent-blue)"
                    : "var(--accent-vermilion)",
            }}
          />
        </div>
      )}
    </button>
  );
}
