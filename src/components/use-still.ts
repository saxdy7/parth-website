"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (change: () => void) => {
  const list = window.matchMedia(query);
  list.addEventListener("change", change);
  return () => list.removeEventListener("change", change);
};

/** true when the visitor asked for less motion. The server doesn't know that, so the first render always says false. */
export const useStill = () => useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
