/**
 * `localStorage` that keeps a value's type and never throws: what was set is
 * what `get` returns — a string stays a string (`'007'`, `'true'`), a number
 * or a boolean comes back as one, an object or an array as itself.
 *
 * Every value is stored as JSON. Plain text written before (by v1, or by
 * hand) reads back as that text, unless it is itself JSON: `true`, `42`. Storage that is not there (a server,
 * Safari's private mode, a sandboxed frame) or is full is skipped: `get`
 * returns `null`, `set` and `remove` do nothing.
 */
export default abstract class LocalStorageHelper {
  /** The stored value, or `null` when there is none or storage is out of reach. */
  static get<T>(itemName: string): T | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const item = window.localStorage.getItem(itemName);

      if (item === null) {
        return null;
      }

      try {
        return JSON.parse(item) as T;
      } catch {
        // Written as plain text: the text itself.
        return item as T;
      }
    } catch {
      return null;
    }
  }

  /** Stores the value as JSON; `undefined` (or a function) removes it. */
  static set<T>(itemName: string, item: T): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const text = JSON.stringify(item) as string | undefined;

      if (text === undefined) {
        window.localStorage.removeItem(itemName);
      } else {
        window.localStorage.setItem(itemName, text);
      }
    } catch {
      // Storage full or blocked. Losing a persisted preference is not worth
      // breaking the app over.
    }
  }

  /** Removes the value. */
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
