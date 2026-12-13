"use client";

import { useEffect, useState } from "react";

/**
 * Registers the service worker on the client side.
 * Renders nothing visible, but exposes a small "update available" banner
 * when a new SW version is waiting to activate.
 */
export default function PWARegister() {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    // Use NEXT_PUBLIC_BASE_PATH so registration works both in dev (basePath="")
    // and on GitHub Pages (basePath="/hangul-tutor").
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
    const swUrl = `${basePath}/sw.js`;

    let registration: ServiceWorkerRegistration | null = null;

    navigator.serviceWorker
      .register(swUrl, { scope: `${basePath}/` })
      .then((reg) => {
        registration = reg;
        // Check for updates every 60 seconds
        setInterval(() => reg.update().catch(() => {}), 60_000);

        // If a new SW is waiting, prompt user to update
        if (reg.waiting) {
          setUpdateAvailable(true);
        }
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && reg.waiting) {
              setUpdateAvailable(true);
            }
          });
        });
      })
      .catch((err) => {
        // SW registration failed — silently ignore in production, log in dev
        if (process.env.NODE_ENV !== "production") {
          console.warn("[PWA] SW registration failed:", err);
        }
      });

    // Listen for controller change (new SW took over)
    const onControllerChange = () => {
      // Reload the page so the new SW controls all resources
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange
      );
    };
  }, []);

  const applyUpdate = () => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.getRegistration().then((reg) => {
      if (reg && reg.waiting) {
        // Tell the waiting SW to skip waiting and activate
        reg.waiting.postMessage({ type: "SKIP_WAITING" });
      }
    });
  };

  if (!updateAvailable) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-[var(--accent-blue)] text-white px-4 py-3 rounded-md shadow-lg flex items-center gap-3 max-w-md">
      <span className="text-sm">Доступна новая версия</span>
      <button
        onClick={applyUpdate}
        className="px-3 py-1 bg-white text-[var(--accent-blue)] rounded text-xs font-medium hover:bg-[var(--accent-rose)]"
      >
        Обновить
      </button>
    </div>
  );
}
