import { inject, type ComputedRef, type InjectionKey, type Ref } from 'vue';

/** What `CLayout` shares with the bars, the menu and the page inside it. */
export interface LayoutContext {
  /** The app is in its phone layout. */
  isMobile: ComputedRef<boolean>;
  /** The layout has a side menu, so a phone header needs a menu button. */
  hasSidebar: Readonly<Ref<boolean>>;
  /** On a phone, the menu is open as a drawer over the page. */
  isSidebarOpen: Readonly<Ref<boolean>>;
  /** Opens the phone's menu drawer. */
  openSidebar: () => void;
  /** Closes the phone's menu drawer. */
  closeSidebar: () => void;
  /** Opens the phone's menu drawer, or closes it when open. */
  toggleSidebar: () => void;
  /**
   * The header's sheet opened or closed on a phone: the header then rises
   * over the bottom bar, with what opens from the sheet.
   */
  setHeaderSheet?: (open: boolean) => void;
}

export const LAYOUT_INJECTION_KEY: InjectionKey<LayoutContext> =
  Symbol('clyso-layout');

/**
 * The context of the enclosing `CLayout`, or `null` outside one. The menu
 * button in the header and the menu drawer use it to open and close the menu
 * without knowing about each other.
 */
export function useLayout(): LayoutContext | null {
  return inject(LAYOUT_INJECTION_KEY, null);
}
