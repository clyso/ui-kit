/** One shortcut in the overlay: what it does and its keys. */
export interface ShortcutItem {
  /** What it does: "Open command palette". */
  label: string;
  /**
   * Its keys as `CKbd` reads them: `+` joins keys pressed together, a space
   * separates steps (`mod+k`, `shift+backspace`, `g c`).
   */
  keys: string;
  /** What a screen reader says instead of the key names ("Strg K"). */
  keysLabel?: string;
}

/** A column of the overlay: shortcuts that belong together. */
export interface ShortcutGroup {
  /** Its heading: "Global", "Navigate", "On this page". */
  label: string;
  /** The shortcuts, in the order they are listed. */
  children: ShortcutItem[];
}
