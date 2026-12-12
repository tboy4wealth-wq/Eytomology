"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react";

export type ThemePreference = "system" | "light" | "dark";
export type TextScale = "normal" | "large";

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: "light" | "dark";
  systemTheme: "light" | "dark";
  textScale: TextScale;
  setPreference: (next: ThemePreference) => void;
  toggleQuickTheme: () => void;
  setTextScale: (next: TextScale) => void;
}

const STORAGE_SCHEME_KEY = "ebma-color-scheme";
const STORAGE_SCALE_KEY = "ebma-text-scale";
const SERVER_THEME_SNAPSHOT = "system|light|normal";
const themeSubscribers = new Set<() => void>();

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applySchemeMeta(pref: ThemePreference) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute(
      "content",
      pref === "system" ? "light dark" : pref,
    );
  }
}

function readThemeSnapshot() {
  let preference: ThemePreference = "system";
  let textScale: TextScale = "normal";
  try {
    const storedPreference = localStorage.getItem(STORAGE_SCHEME_KEY);
    if (storedPreference === "light" || storedPreference === "dark") preference = storedPreference;
    if (localStorage.getItem(STORAGE_SCALE_KEY) === "large") textScale = "large";
  } catch {
    // Use defaults when browser storage is unavailable.
  }
  const systemTheme: "light" | "dark" = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  return `${preference}|${systemTheme}|${textScale}`;
}

function subscribeToTheme(listener: () => void) {
  themeSubscribers.add(listener);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = () => listener();
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_SCHEME_KEY) {
      applySchemeMeta(event.newValue === "light" || event.newValue === "dark" ? event.newValue : "system");
    }
    if (event.key === STORAGE_SCALE_KEY) {
      if (event.newValue === "large") document.documentElement.setAttribute("data-text-scale", "large");
      else document.documentElement.removeAttribute("data-text-scale");
    }
    if (event.key === STORAGE_SCHEME_KEY || event.key === STORAGE_SCALE_KEY) listener();
  };
  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", onStorage);
  return () => {
    themeSubscribers.delete(listener);
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
  };
}

function notifyThemeSubscribers() {
  themeSubscribers.forEach((listener) => listener());
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // useSyncExternalStore gives the server and hydration pass the same snapshot,
  // then switches to localStorage/system preferences without mismatched markup.
  const snapshot = useSyncExternalStore(
    subscribeToTheme,
    readThemeSnapshot,
    () => SERVER_THEME_SNAPSHOT,
  );
  const [preference, systemTheme, textScale] = snapshot.split("|") as [
    ThemePreference,
    "light" | "dark",
    TextScale,
  ];

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      if (next === "system") {
        localStorage.removeItem(STORAGE_SCHEME_KEY);
      } else {
        localStorage.setItem(STORAGE_SCHEME_KEY, next);
      }
    } catch {
      // ignore
    }
    applySchemeMeta(next);
    notifyThemeSubscribers();
  }, []);

  const resolvedTheme: "light" | "dark" =
    preference === "system" ? systemTheme : preference;

  const toggleQuickTheme = useCallback(() => {
    const target = resolvedTheme === "dark" ? "light" : "dark";
    if (target === systemTheme) {
      setPreference("system");
    } else {
      setPreference(target);
    }
  }, [resolvedTheme, systemTheme, setPreference]);

  const setTextScale = useCallback((next: TextScale) => {
    try {
      if (next === "large") {
        localStorage.setItem(STORAGE_SCALE_KEY, "large");
        document.documentElement.setAttribute("data-text-scale", "large");
      } else {
        localStorage.removeItem(STORAGE_SCALE_KEY);
        document.documentElement.removeAttribute("data-text-scale");
      }
    } catch {
      // ignore
    }
    notifyThemeSubscribers();
  }, []);

  return (
    <ThemeContext
      value={{
        preference,
        resolvedTheme,
        systemTheme,
        textScale,
        setPreference,
        toggleQuickTheme,
        setTextScale,
      }}
    >
      {children}
    </ThemeContext>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider.");
  }
  return ctx;
}
