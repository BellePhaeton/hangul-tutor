"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "../lib/store/progress";

const NAV_ITEMS = [
  { href: "/", label: "Главная" },
  { href: "/alphabet", label: "Алфавит" },
  { href: "/vocabulary", label: "Словарь" },
  { href: "/practice", label: "Упражнения" },
  { href: "/progress", label: "Прогресс" },
];

export default function Header() {
  const pathname = usePathname();
  const language = useProgress((s) => s.settings.language);
  const setLanguage = useProgress((s) => s.setLanguage);

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-[var(--border)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="text-2xl font-hangul text-[var(--accent-vermilion)]">한</span>
          <span className="text-[var(--foreground)]">Hangul Tutor</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-md text-sm font-medium ${
                  active
                    ? "bg-[var(--accent-blue)] text-white"
                    : "text-[var(--foreground)] hover:bg-[var(--accent-rose)]/30"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setLanguage(language === "ru" ? "en" : "ru")}
          className="px-3 py-1.5 text-sm rounded-md border border-[var(--border)] hover:bg-[var(--accent-rose)]/30 font-medium"
          aria-label="Switch language"
        >
          {language === "ru" ? "RU" : "EN"}
        </button>
      </div>

      {/* Mobile nav */}
      <nav className="md:hidden flex items-center justify-around border-t border-[var(--border)] bg-white">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 px-2 py-2 text-xs font-medium text-center ${
                active ? "text-[var(--accent-blue)] border-b-2 border-[var(--accent-blue)]" : "text-[var(--foreground-muted)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
