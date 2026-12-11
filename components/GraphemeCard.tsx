import { Grapheme } from "../lib/types";
import { useProgress } from "../lib/store/progress";

interface GraphemeCardProps {
  grapheme: Grapheme;
  onClick?: () => void;
}

export default function GraphemeCard({ grapheme, onClick }: GraphemeCardProps) {
  const isLearned = useProgress((s) => s.learnedGraphemes.includes(grapheme.id));

  return (
    <button
      onClick={onClick}
      className={`grapheme-card relative flex flex-col items-center justify-center p-4 rounded-lg border bg-white ${
        isLearned ? "border-[var(--accent-success)]" : "border-[var(--border)]"
      } aspect-square`}
    >
      {isLearned && (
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
    </button>
  );
}
