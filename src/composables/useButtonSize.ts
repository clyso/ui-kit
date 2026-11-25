import {
  computed,
  inject,
  provide,
  type ComputedRef,
  type InjectionKey,
} from 'vue';
import type { ButtonSize } from '../types/button';

/**
 * The size a component gives the buttons in one of its slots (a result's
 * actions): a button with no `size` of its own takes it.
 */
export const BUTTON_SIZE_INJECTION_KEY: InjectionKey<ComputedRef<ButtonSize>> =
  Symbol('clyso-button-size');

export function provideButtonSize(size: () => ButtonSize): void {
  provide(BUTTON_SIZE_INJECTION_KEY, computed(size));
}

/** A button's own `size`, or the one its slot gives, or `md`. */
export function useButtonSize(
  own: () => ButtonSize | undefined,
): ComputedRef<ButtonSize> {
  const given = inject(BUTTON_SIZE_INJECTION_KEY, undefined);

  return computed(() => own() ?? given?.value ?? 'md');
}
