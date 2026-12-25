/** localStorage can throw (private mode, blocked storage), so every access is guarded. */
export function load<T>(key: string, isValid: (v: unknown) => v is T, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`skycast:${key}`);
    if (raw === null) return fallback;
    const value: unknown = JSON.parse(raw);
    return isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(`skycast:${key}`, JSON.stringify(value));
  } catch {
    // Persistence is a convenience; the app works without it.
  }
}
