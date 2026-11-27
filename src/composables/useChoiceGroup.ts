import {
  inject,
  provide,
  type ComputedRef,
  type InjectionKey,
  type Ref,
} from 'vue';
import type { ChoiceValue } from '../types/choice';

/** What a `CCheckboxGroup` or a `CRadioGroup` tells the choices inside it. */
export interface ChoiceGroupContext {
  /** The `name` every input of the group shares. */
  name: ComputedRef<string>;
  isChecked: (value: ChoiceValue) => boolean;
  toggle: (value: ChoiceValue, checked: boolean) => void;
  disabled: ComputedRef<boolean>;
  /** The group's own `readonly`, or its form's: no choice inside can change. */
  readonly: ComputedRef<boolean>;
  invalid: ComputedRef<boolean>;
  /**
   * Counts the radios chosen. The browser unchecks the old radio itself, and
   * a parent may refuse the new value: each radio then puts its input back
   * from the model.
   */
  revision?: Ref<number>;
}

export const CHECKBOX_GROUP_KEY: InjectionKey<ChoiceGroupContext> = Symbol(
  'clyso-checkbox-group',
);

export const RADIO_GROUP_KEY: InjectionKey<ChoiceGroupContext> =
  Symbol('clyso-radio-group');

export function provideChoiceGroup(
  key: InjectionKey<ChoiceGroupContext>,
  context: ChoiceGroupContext,
): void {
  provide(key, context);
}

export function useChoiceGroup(
  key: InjectionKey<ChoiceGroupContext>,
): ChoiceGroupContext | undefined {
  return inject(key, undefined);
}
