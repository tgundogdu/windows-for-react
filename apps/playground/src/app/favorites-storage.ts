const STORAGE_KEY = "react-web-windows-playground:favorites";

/** Stored favorite keys; `undefined` (nothing stored yet) lets the registry's `favorite: true` entries apply. */
export const loadFavorites = (): string[] | undefined => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = saved ? JSON.parse(saved) : undefined;
    return Array.isArray(parsed) ? parsed.filter((key): key is string => typeof key === "string") : undefined;
  } catch {
    return undefined;
  }
};

export const saveFavorites = (keys: string[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
  } catch {
    // Storage can be unavailable (private mode, quota); favorites then last for the session only.
  }
};
