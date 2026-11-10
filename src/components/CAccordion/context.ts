import type { InjectionKey } from 'vue';

export type AccordionName = string | number;

export interface AccordionContext {
  isOpen: (name: AccordionName) => boolean;
  toggle: (name: AccordionName) => void;
}

export const ACCORDION_KEY: InjectionKey<AccordionContext> =
  Symbol('CAccordion');
