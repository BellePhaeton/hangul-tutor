"use client";

import { useMasteryBootstrap } from "../lib/migration";

/**
 * Invisible component that initializes the mastery store on app load:
 *   - Migrates old progress + weights data into unified mastery (one-time)
 *   - Applies time-based decay (every day without practice: -5 mastery)
 *
 * Rendered once in the root layout.
 */
export default function MasteryBootstrap() {
  useMasteryBootstrap();
  return null;
}
