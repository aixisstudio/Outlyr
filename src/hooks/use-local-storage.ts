"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Dispatch, SetStateAction } from "react";

const CHANGE_EVENT = "outlyr:local-storage-change";

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const rawValue = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key),
    () => null,
  );

  let value = initialValue;
  if (rawValue !== null) {
    try {
      value = JSON.parse(rawValue) as T;
    } catch {
      value = initialValue;
    }
  }

  const setValue = useCallback<Dispatch<SetStateAction<T>>>((nextValue) => {
    const stored = window.localStorage.getItem(key);
    let current = initialValue;
    if (stored !== null) {
      try {
        current = JSON.parse(stored) as T;
      } catch {
        current = initialValue;
      }
    }
    const resolved = typeof nextValue === "function"
      ? (nextValue as (previous: T) => T)(current)
      : nextValue;
    window.localStorage.setItem(key, JSON.stringify(resolved));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, [initialValue, key]);

  return [value, setValue, rawValue !== null] as const;
}
