"use client";

import { useEffect, useState, useCallback } from "react";

/**
 * Wake Lock API keeps the screen from turning off while the user is in a
 * training session. The lock is automatically released when the page is
 * unloaded or when `release()` is called.
 *
 * Usage:
 *   const { active, request, release } = useWakeLock();
 *   useEffect(() => { request(); return release; }, [request, release]);
 *
 * Browser support:
 *   - Chrome/Edge/Opera (desktop & Android): yes
 *   - Safari 16.4+ (desktop & iOS): yes
 *   - Firefox: not yet (silently no-ops)
 *
 * Falls back gracefully if unsupported — the hook simply does nothing.
 */
export function useWakeLock() {
  const [active, setActive] = useState(false);
  const [supported, setSupported] = useState(false);
  // Use a ref-like variable stored outside React state to avoid re-renders
  let wakeLock: WakeLockSentinel | null = null;

  useEffect(() => {
    setSupported(typeof navigator !== "undefined" && "wakeLock" in navigator);
  }, []);

  const request = useCallback(async () => {
    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      setActive(true);
      // Auto-release on visibility change (browser will release anyway, but we sync state)
      const onVisible = () => {
        if (document.visibilityState === "visible" && wakeLock === null) {
          // Try to re-acquire if the page became visible again
          request();
        }
      };
      document.addEventListener("visibilitychange", onVisible);
      wakeLock.addEventListener("release", () => {
        setActive(false);
        wakeLock = null;
        document.removeEventListener("visibilitychange", onVisible);
      });
    } catch (err) {
      // User denied or not allowed — silently ignore
      if (process.env.NODE_ENV !== "production") {
        console.warn("[WakeLock] request failed:", err);
      }
    }
  }, []);

  const release = useCallback(() => {
    if (wakeLock) {
      wakeLock.release().catch(() => {});
      wakeLock = null;
      setActive(false);
    }
  }, []);

  return { active, supported, request, release };
}

// Minimal type declarations for browsers that ship the Wake Lock API.
// (TypeScript lib may not include these yet in all setups.)
interface WakeLockSentinel extends EventTarget {
  release(): Promise<void>;
  addEventListener(
    type: "release",
    listener: (this: WakeLockSentinel, ev: Event) => void
  ): void;
}

interface WakeLock {
  request(type: "screen"): Promise<WakeLockSentinel>;
}

interface Navigator {
  wakeLock?: WakeLock;
}
