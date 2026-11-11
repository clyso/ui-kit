import {
  type DeepReadonly,
  hasInjectionContext,
  inject,
  type InjectionKey,
  readonly,
  ref,
  type Ref,
} from 'vue';
import {
  DEFAULT_THEME,
  THEMES,
  THEME_STORAGE_KEY,
  type Theme,
} from '../types/theme';
import { LocalStorageHelper } from '../helpers';

/**
 * Provided by a `CConfigProvider` with `target="self"` so a subtree can run a
 * different theme from the rest of the page. Everything else reads the global
 * ref, including teleported content, which lives outside the component tree.
 */
export const THEME_INJECTION_KEY: InjectionKey<Ref<Theme>> =
  Symbol('clyso-theme');

function isTheme(value: unknown): value is Theme {
  return THEMES.includes(value as Theme);
}

/**
 * What the CSS would pick on its own. `colors_and_type.css` auto-applies the
 * high-contrast tokens under `prefers-contrast: more`, so resolving contrast
 * first keeps the attribute we write in agreement with the stylesheet — an
 * explicit `data-theme` outranks that media block.
 */
function systemTheme(): Theme {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return DEFAULT_THEME;
  }

  if (window.matchMedia('(prefers-contrast: more)').matches) {
    return 'hc';
  }

  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }

  return 'light';
}

const stored = LocalStorageHelper.get<string>(THEME_STORAGE_KEY);
const hasExplicitChoice = ref(isTheme(stored));
const globalTheme = ref<Theme>(isTheme(stored) ? stored : systemTheme());

if (typeof window !== 'undefined' && window.matchMedia) {
  const follow = () => {
    if (!hasExplicitChoice.value) {
      globalTheme.value = systemTheme();
    }
  };

  window
    .matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', follow);
  window
    .matchMedia('(prefers-contrast: more)')
    .addEventListener('change', follow);
}

/** Sets the page-wide theme and remembers the choice. */
export function setTheme(theme: Theme): void {
  globalTheme.value = theme;
  hasExplicitChoice.value = true;
  LocalStorageHelper.set(THEME_STORAGE_KEY, theme);
}

/** Forgets the stored choice and goes back to following the system. */
export function resetTheme(): void {
  hasExplicitChoice.value = false;
  LocalStorageHelper.remove(THEME_STORAGE_KEY);
  globalTheme.value = systemTheme();
}

/**
 * Reads the theme in effect here — the nearest scoped provider's, or the
 * page-wide one. Works anywhere, including outside a component.
 *
 * The returned ref is read-only on purpose: a scoped subtree is driven by its
 * provider's prop, so writing to it would fight that prop. Changing the theme
 * is a page-wide action, which is what `setTheme` is for.
 */
export function useTheme(): {
  theme: DeepReadonly<Ref<Theme>>;
  setTheme: typeof setTheme;
  resetTheme: typeof resetTheme;
} {
  return {
    // Outside a component (a store, a plain module) there is nothing to
    // inject from: the page-wide theme is the one in effect.
    theme: readonly(
      hasInjectionContext()
        ? inject(THEME_INJECTION_KEY, globalTheme)
        : globalTheme,
    ),
    setTheme,
    resetTheme,
  };
}

/** For CConfigProvider, which owns the global ref rather than reading it. */
export function useGlobalThemeRef(): Ref<Theme> {
  return globalTheme;
}
