import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDensity, useGlobalDensityRef } from '../../composables/useDensity';
import {
  resetTheme,
  setTheme,
  useGlobalThemeRef,
} from '../../composables/useTheme';
import { themeScript } from '../themeScript';

const root = document.documentElement;

function system(matches: { contrast: boolean; dark: boolean }): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches:
      (query.includes('contrast') && matches.contrast) ||
      (query.includes('dark') && matches.dark),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function run(): void {
  root.removeAttribute('data-theme');
  root.removeAttribute('data-density');
  root.className = '';
  new Function(themeScript())();
}

describe('themeScript', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    root.className = '';
  });

  it.each([
    { contrast: false, dark: false },
    { contrast: false, dark: true },
    { contrast: true, dark: true },
  ])('picks what the app will pick from the system: %o', (matches) => {
    system(matches);
    resetTheme();
    run();

    const theme = useGlobalThemeRef().value;

    expect(root.dataset.theme).toBe(theme);
    expect(root.classList.contains(`surface-${theme}`)).toBe(true);
    expect(root.dataset.density).toBe(useGlobalDensityRef().value);
  });

  it('takes the stored choice, as the app stores it', () => {
    system({ contrast: false, dark: false });
    setTheme('dark');
    setDensity('compact');
    run();

    expect(root.dataset.theme).toBe('dark');
    expect(root.classList.contains('surface-dark')).toBe(true);
    expect(root.dataset.density).toBe('compact');

    resetTheme();
    setDensity('cozy');
  });

  it('takes a choice stored as plain text, as v1 stored it', () => {
    system({ contrast: false, dark: false });
    localStorage.setItem('clyso-lib-theme', 'hc');
    localStorage.setItem('clyso-lib-density', 'comfortable');
    run();

    expect(root.dataset.theme).toBe('hc');
    expect(root.dataset.density).toBe('comfortable');

    localStorage.clear();
  });

  it('ignores a stored value it does not know', () => {
    system({ contrast: false, dark: true });
    localStorage.setItem('clyso-lib-theme', 'sepia');
    localStorage.setItem('clyso-lib-density', '{"broken":');
    run();

    expect(root.dataset.theme).toBe('dark');
    expect(root.dataset.density).toBe('cozy');
  });
});
