"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Hydration-safe hook using React 19's useSyncExternalStore.
 * Returns `false` during SSR & initial hydration pass, and `true` on client mount.
 * Avoids cascading setState-in-effect renders and prevents SSR HTML blanking.
 */
export function useHasMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
