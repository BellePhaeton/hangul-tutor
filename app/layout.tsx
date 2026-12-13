import type { Metadata, Viewport } from "next";
import "./globals.css";
import PWARegister from "../components/PWARegister";

// basePath is exposed to client via next.config.ts env field
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "Hangul Tutor — Изучай корейский алфавит",
  description:
    "Веб-приложение для изучения хангыля с нуля: 40 графем, упражнения, прогресс.",
  applicationName: "Hangul Tutor",
  formatDetection: {
    telephone: false,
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
      <head>
        {/* PWA manifest — must include basePath explicitly because Next.js
            metadata API does not prepend basePath to the manifest URL. */}
        <link rel="manifest" href={`${BASE_PATH}/manifest.json`} />

        {/* Icons — same basePath issue. Include all sizes explicitly. */}
        <link
          rel="icon"
          href={`${BASE_PATH}/icon-32.png`}
          sizes="32x32"
          type="image/png"
        />
        <link
          rel="icon"
          href={`${BASE_PATH}/icon-192.png`}
          sizes="192x192"
          type="image/png"
        />
        <link
          rel="icon"
          href={`${BASE_PATH}/icon-512.png`}
          sizes="512x512"
          type="image/png"
        />
        <link
          rel="apple-touch-icon"
          href={`${BASE_PATH}/icon-180.png`}
          sizes="180x180"
          type="image/png"
        />

        {/* iOS standalone mode meta tags */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Hangul Tutor" />

        {/* Android Chrome theme color (standalone mode status bar) */}
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="min-h-full flex flex-col bg-paper">
        {children}
        <PWARegister />
      </body>
    </html>
  );
}
