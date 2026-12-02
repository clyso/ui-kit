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
  DEFAULT_DENSITY,
  DENSITIES,
  DENSITY_STORAGE_KEY,
  type Density,
} from '../types/theme';
import { LocalStorageHelper } from '../helpers';

export const DENSITY_INJECTION_KEY: InjectionKey<Ref<Density>> =
  Symbol('clyso-density');

function isDensity(value: unknown): value is Density {
  return DENSITIES.includes(value as Density);
}

const stored = LocalStorageHelper.get<string>(DENSITY_STORAGE_KEY);
const globalDensity = ref<Density>(
  isDensity(stored) ? stored : DEFAULT_DENSITY,
);

/** Sets the page-wide density and remembers the choice. */
export function setDensity(density: Density): void {
  globalDensity.value = density;
  LocalStorageHelper.set(DENSITY_STORAGE_KEY, density);
}

/**
 * Reads the density in effect here. Components size themselves from the
 * `--d-*` CSS variables; this is for the cases that need the value in JS —
 * a virtualised table computing row height, for instance.
 */
export function useDensity(): {
  density: DeepReadonly<Ref<Density>>;
  setDensity: typeof setDensity;
} {
  return {
    density: readonly(
      hasInjectionContext()
        ? inject(DENSITY_INJECTION_KEY, globalDensity)
        : globalDensity,
    ),
    setDensity,
  };
}

/** For CConfigProvider, which owns the global ref rather than reading it. */
export function useGlobalDensityRef(): Ref<Density> {
  return globalDensity;
}
