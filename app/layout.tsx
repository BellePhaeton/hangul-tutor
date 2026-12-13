import type { Metadata, Viewport } from "next";
import "./globals.css";
import PWARegister from "../components/PWARegister";

export const metadata: Metadata = {
  title: "Hangul Tutor — Изучай корейский алфавит",
  description:
    "Веб-приложение для изучения хангыля с нуля: 40 графем, упражнения, прогресс.",
  manifest: "/manifest.json",
  applicationName: "Hangul Tutor",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Hangul Tutor",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-180.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/icon-192.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#2b4c7e",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-paper">
        {children}
        <PWARegister />
      </body>
    </html>
  );
}
