import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hangul Tutor — Изучай корейский алфавит",
  description:
    "Веб-приложение для изучения хангыля с нуля: 40 графем, упражнения, прогресс.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-paper">{children}</body>
    </html>
  );
}
