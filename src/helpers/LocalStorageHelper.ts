/**
 * Ported from v1. The difference: every access is guarded.
 *
 * The library reads storage at module-evaluation time (see `useTheme`), and
 * `localStorage` is not always there — it throws in Safari private mode, and it
 * does not exist during server-side rendering. v1 could assume a browser
 * because it only ran inside an app shell; a library cannot.
 */
export default abstract class LocalStorageHelper {
  static get<T>(itemName: string): T | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const item = window.localStorage.getItem(itemName);
      const numPattern = /^\d+$/;
      const jsonPattern = /[[{].*[}\]]/;

      if (!item) {
        return null;
      }

      if (jsonPattern.test(item)) {
        return JSON.parse(item);
      }

      if (numPattern.test(item)) {
        return parseFloat(item) as T;
      }

      return item as T;
    } catch {
      return null;
    }
  }

  static set<T>(itemName: string, item: T): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const stringifiedValue =
        typeof item === 'string' ? item : JSON.stringify(item);

      window.localStorage.setItem(itemName, stringifiedValue);
    } catch {
      // Storage full or blocked. Losing a persisted preference is not worth
      // breaking the app over.
    }
  }

  static remove(itemName: string): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.removeItem(itemName);
    } catch {
      // See set().
    }
  }
}
