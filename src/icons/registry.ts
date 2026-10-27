import { shallowReactive } from 'vue';
import { ICONS } from './icons';

type BuiltInIcons = { [Name in keyof typeof ICONS]: true };

/**
 * Every icon name `CIcon` accepts. An application adds its own icons by
 * augmenting this interface and registering their markup:
 *
 * ```ts
 * declare module '@clyso/ui-kit' {
 *   interface IconRegistry {
 *     'crush-osd': true;
 *   }
 * }
 *
 * registerIcons({ 'crush-osd': '<path d="M6 3h12v18H6z" />' });
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IconRegistry extends BuiltInIcons {}

/**
 * The name of an icon, such as `'refresh'`: one of the design system's set
 * (every name is listed in COMPONENTS.md under Icons, and drawn on the
 * playground's CIcon page), or one the app added with `registerIcons`. A
 * misspelled name is a type error.
 */
export type IconName = keyof IconRegistry & string;

const registered = shallowReactive<Record<string, string>>({});

/**
 * Adds an application's own icons, or replaces a design-system one. Each value
 * is the inner markup of a 24×24 SVG drawn with `currentColor`, stroked like
 * the rest of the set.
 */
export function registerIcons(icons: Partial<Record<IconName, string>>): void {
  Object.assign(registered, icons);
}

export function iconMarkup(name: IconName): string | undefined {
  return registered[name] ?? (ICONS as Record<string, string>)[name];
}

export const ICON_NAMES = Object.keys(ICONS) as (keyof typeof ICONS)[];
