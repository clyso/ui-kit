import { API } from './api';
import { cButtonDemo } from './demos/c-button';
import type { ComponentDemo } from './types';

/**
 * Components with a playground page. Everything else in the library still
 * appears in the menu, greyed out — the gap between "exists" and "can be
 * looked at" is the point of this app.
 */
export const DEMOS: Record<string, ComponentDemo> = {
  CButton: cButtonDemo,
};

export interface MenuItem {
  name: string;
  hasDemo: boolean;
}

export const MENU: MenuItem[] = Object.keys(API)
  .sort()
  .map((name) => ({ name, hasDemo: name in DEMOS }));
