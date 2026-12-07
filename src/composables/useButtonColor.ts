import { computed, provide, type ComputedRef, type InjectionKey } from 'vue';
import type { Color } from '../types/color';

/**
 * The colour a component gives the buttons in one of its slots (an alert's
 * actions): a `soft` or `ghost` button with no `color` of its own takes it
 * when it is a status colour.
 */
export const BUTTON_COLOR_INJECTION_KEY: InjectionKey<
  ComputedRef<Color | undefined>
> = Symbol('clyso-button-color');

export function provideButtonColor(color: () => Color): void {
  provide(BUTTON_COLOR_INJECTION_KEY, computed(color));
}

const NO_COLOR = computed(() => undefined);

/**
 * Called by an overlay (a modal, a drawer, a popover's panel), beside
 * `resetFormState()`: what it draws looks apart from the place it was
 * written in, so the colour that place gives its buttons stops at it. A
 * modal declared in an alert's actions keeps its buttons neutral.
 */
export function resetButtonColor(): void {
  provide(BUTTON_COLOR_INJECTION_KEY, NO_COLOR);
}
