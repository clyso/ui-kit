import type { InjectionKey } from 'vue';
import type { Key } from '../../types/key';

export interface AccordionContext {
  isOpen: (name: Key) => boolean;
  toggle: (name: Key) => void;
}

export const ACCORDION_KEY: InjectionKey<AccordionContext> =
  Symbol('CAccordion');
