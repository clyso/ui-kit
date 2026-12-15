<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    ref,
    useAttrs,
    useId,
    useSlots,
    warn,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { tabbables } from '../../helpers/focus';
  import { isPageHeld } from '../../helpers/overlay';
  import { useLayout } from '../../composables/useLayout';
  import { usePageKeydown } from '../../composables/usePageKeydown';
  import {
    useRouteMatch,
    useRouteReady,
  } from '../../composables/useRouteMatch';
  import { useScrollLock } from '../../composables/useScrollLock';
  import { useLocale } from '../../i18n/useLocale';
  import type { Key } from '../../types/key';
  import type { SidebarGroup, SidebarItem } from '../../types/sidebar';
  import CButton from '../CButton/CButton.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CKbd from '../CKbd/CKbd.vue';
  import CText from '../CText/CText.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';
  import SidebarRow from './SidebarRow.vue';

  // Two roots on a phone (the scrim and the menu): attributes go to the menu.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to its `<nav>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'onSelect'> {
    /**
     * The menu, as data: a list of groups, each with its rows. A row has a
     * label, an icon, a `to` or `href`, and an optional count. Rows with
     * `hidden` are not shown, and a group with no rows left to show is not
     * shown either.
     */
    groups: SidebarGroup[];

    /**
     * Narrows the menu to a column of icons (a rail). When the user points
     * at the rail, or moves the focus into it with Tab, the full menu opens
     * over the page. With `collapsedWidth` 0 it hides the menu completely
     * instead. Bind it with `v-model:collapsed`, and save the value yourself
     * if it should stay after a reload.
     */
    collapsed?: boolean;

    /**
     * The width of the menu when `collapsed` is set. The only value is `0`:
     * the menu never narrows to a rail of icons and never takes the page's
     * room. Collapsed, it is off the screen; opened, it slides in over the
     * page. A tab at the menu's edge opens and closes it; a pick, a click
     * outside or [Esc] closes it. If you leave it out, `collapsed` narrows the
     * menu to the rail. On a phone the menu is a drawer either way.
     */
    collapsedWidth?: 0;

    /**
     * Shows the button at the bottom of the menu that narrows it to icons
     * and widens it again. Turn it off for a menu that never narrows, or
     * when the app does it from somewhere else (for example, a button in the
     * top bar bound to the same `collapsed`). With `collapsedWidth` 0 the
     * menu has no such button: its tab opens and closes it.
     */
    collapsible?: boolean;

    /**
     * With `collapsedWidth` 0, lets ⌘B (Ctrl+B outside a Mac) open and close
     * the menu from anywhere on the page; opened so, the menu takes the
     * focus. The tab's tooltip shows the key. Turn it off when the app binds
     * its own key. List the key in the app's `CShortcutOverlay` yourself.
     */
    hotkey?: boolean;

    /**
     * The keys of the open groups (only groups with `collapsible` can be
     * closed). Bind it with `v-model:expandedKeys`, and save the value
     * yourself if it should stay after a reload. If you leave it out, every
     * group starts open. When the current page moves to a row of a closed
     * group, that group opens by itself.
     */
    expandedKeys?: Key[];

    /**
     * The name a screen reader announces for the menu. If you leave it out,
     * the locale's text is used ("Main" in English).
     */
    ariaLabel?: string;

    /**
     * The text of the button at the bottom while the menu is wide. If you
     * leave it out, the locale's text is used ("Collapse" in English).
     */
    collapseText?: string;

    /**
     * The text of the button at the bottom while the menu is narrowed (or
     * hidden). If you leave it out, the locale's text is used ("Expand" in
     * English).
     */
    expandText?: string;

    /**
     * The name a screen reader announces for the drawer's close button on a
     * phone, and for the tab of an open menu with `collapsedWidth` 0. If you
     * leave it out, the locale's text is used ("Close menu" in English).
     */
    closeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    collapsed: false,
    collapsedWidth: undefined,
    collapsible: true,
    hotkey: true,
    expandedKeys: undefined,
    ariaLabel: undefined,
    collapseText: undefined,
    expandText: undefined,
    closeLabel: undefined,
  });

  const emit = defineEmits<{
    'update:collapsed': [collapsed: boolean];
    /**
     * Fires with the new list of open groups (`v-model:expandedKeys`): when
     * the user clicks a group's heading, or when a group opens by itself
     * because it holds the current page.
     */
    'update:expandedKeys': [keys: Key[]];
    /**
     * Fires when the user chooses a row. A row with neither `to` nor `href`
     * does nothing else, so handle it here.
     */
    select: [item: SidebarItem];
  }>();

  defineSlots<{
    /**
     * Content above the groups, such as a switch between workspaces, or on a
     * phone a status row under the drawer's brand. `folded` is `true` while
     * the menu is narrowed to icons (show only a small tile then), and
     * `drawer` is `true` when it is the phone drawer.
     */
    header?: (props: {
      folded: boolean;
      drawer: boolean;
      /**
       * Keeps the narrowed menu open over the page. Call it with `true` when
       * a dropdown inside this slot opens, and with `false` when it closes,
       * so the menu does not narrow while the dropdown is in use.
       */
      hold: (held: boolean) => void;
    }) => unknown;
    /**
     * Content under the groups, above the button at the bottom: for example,
     * the app's version or a card of the signed-in user. Not shown on a
     * phone.
     */
    footer?: (props: { folded: boolean }) => unknown;
    /**
     * Phone only: the top row of the drawer, beside its close button (for
     * example, the app's name).
     */
    brand?: () => unknown;
    /** Phone only: the bottom of the drawer, in place of the `footer` slot. */
    'drawer-footer'?: () => unknown;
    /**
     * Replaces the icon at the start of each row. A menu that narrows to
     * icons needs something here, because the narrow menu shows nothing
     * else.
     */
    'item-prefix'?: (props: { item: SidebarItem; folded: boolean }) => unknown;
    /** Replaces the text of each row with your own markup. */
    'item-label'?: (props: { item: SidebarItem; folded: boolean }) => unknown;
    /**
     * Replaces the count at the end of each row, for example with a dot or a
     * tag. Hidden while the menu is narrowed to icons.
     */
    'item-suffix'?: (props: { item: SidebarItem; folded: boolean }) => unknown;
  }>();

  const layout = useLayout();

  const locale = useLocale();

  const words = computed(() => ({
    label: props.ariaLabel ?? locale.value.sidebar.label,
    collapse: props.collapseText ?? locale.value.sidebar.collapse,
    expand: props.expandText ?? locale.value.sidebar.expand,
    close: props.closeLabel ?? locale.value.sidebar.close,
    // The floating menu's tab, while the menu is closed.
    open: locale.value.header.menu,
  }));
  const idPrefix = useId();
  const slots = useSlots();
  const attrs = useAttrs();

  // The menu's id, which a button that shows it names in `aria-controls`.
  const menuId = computed(() =>
    typeof attrs.id === 'string' && attrs.id ? attrs.id : `${idPrefix}-menu`,
  );

  // `collapsedWidth` 0: folded, the menu is hidden whole, not a rail.
  const hidesWhole = computed(() => props.collapsedWidth === 0);

  // Folded to its rail, the menu shows only the rows' icons: a row without
  // one there is a blank.
  watch(
    () =>
      [
        props.groups,
        props.collapsible,
        props.collapsed,
        layout?.isMobile.value,
      ] as const,
    ([groups, collapsible, collapsed]) => {
      // The phone's drawer never folds, a menu hidden whole has no rail.
      if (
        (!collapsible && !collapsed) ||
        hidesWhole.value ||
        slots['item-prefix'] ||
        layout?.isMobile.value
      ) {
        return;
      }

      const bare = groups
        .flatMap((group) => group.children)
        .filter((item) => !item.icon && !item.hidden)
        .map((item) => item.key);

      if (bare.length) {
        warn(
          `CSidebar: rows without an icon in a menu that folds: ${bare.join(', ')}. Give them icons, or set \`collapsible\` to false.`,
        );
      }
    },
    { immediate: true, deep: true },
  );

  const isDrawer = computed(() => layout?.isMobile.value ?? false);
  const isOpen = computed(() => layout?.isSidebarOpen.value ?? false);
  const isCollapsed = computed(
    () => props.collapsed && !hidesWhole.value && !isDrawer.value,
  );
  // `collapsedWidth` 0 on a wide screen: the menu floats over the page,
  // off the screen while collapsed, opened and closed by its tab.
  const isFloating = computed(() => hidesWhole.value && !isDrawer.value);
  const isHidden = computed(() => isFloating.value && props.collapsed);
  const isFloatingOpen = computed(() => isFloating.value && !props.collapsed);

  // Folded, the menu opens over the page while the pointer or the focus is
  // in it, or while something in its head holds it open. State, not CSS
  // `:focus-within`: a click on the fold control leaves the focus on it, and
  // the menu would open again the moment the pointer left.
  const menu = ref<HTMLElement | null>(null);
  const pointerInside = ref(false);
  const focusInside = ref(false);
  const held = ref(false);
  const isOverlay = computed(
    () =>
      isCollapsed.value &&
      (pointerInside.value || focusInside.value || held.value),
  );
  const isFolded = computed(() => isCollapsed.value && !isOverlay.value);

  function hold(value: boolean): void {
    held.value = value;
  }

  const visibleGroups = computed(() =>
    props.groups
      .filter((group) => !group.hidden)
      .map((group) => ({
        ...group,
        children: group.children.filter((item) => !item.hidden),
      }))
      .filter((group) => group.children.length > 0),
  );

  // Ids from the group's place, not its key: a key may hold a space.
  function titleId(index: number): string {
    return `${idPrefix}-group-${index}`;
  }

  function listId(index: number): string {
    return `${idPrefix}-group-${index}-rows`;
  }

  // Unbound, every group with `collapsible` is open until one is toggled,
  // groups that arrive later included.
  const ownExpanded = ref<Key[] | null>(null);

  // Keys set here, until the bound prop brings them back: the group holding
  // the current page is open in the first render, not one update later.
  const pending = ref<Key[] | null>(null);

  watch(
    () => props.expandedKeys,
    () => {
      pending.value = null;
    },
  );

  const expanded = computed(
    () =>
      pending.value ??
      props.expandedKeys ??
      ownExpanded.value ??
      props.groups
        .filter((group) => group.collapsible)
        .map((group) => group.key),
  );
  const expandedSet = computed(() => new Set(expanded.value));

  // A heading folds only with a label to click, and never on the rail, which
  // stays a column of every row's icon.
  function isFoldable(group: SidebarGroup): boolean {
    return !!group.collapsible && !!group.label && !isCollapsed.value;
  }

  function isGroupOpen(group: SidebarGroup): boolean {
    return !isFoldable(group) || expandedSet.value.has(group.key);
  }

  function setExpanded(keys: Key[]): void {
    ownExpanded.value = keys;
    pending.value = keys;
    emit('update:expandedKeys', keys);
    void nextTick(() => {
      pending.value = null;
    });
  }

  function toggleGroup(key: Key): void {
    setExpanded(
      expandedSet.value.has(key)
        ? expanded.value.filter((each) => each !== key)
        : [...expanded.value, key],
    );
  }

  // The current page, as each row marks it: none before the router's first
  // navigation.
  const matches = useRouteMatch();
  const routeReady = useRouteReady();

  function isCurrent(item: SidebarItem): boolean {
    return (
      !item.disabled &&
      (item.active ?? (item.to !== undefined && matches(item.to, item.match)))
    );
  }

  const currentRows = computed(() =>
    visibleGroups.value
      .filter((group) => group.collapsible && group.label)
      .flatMap((group) =>
        group.children
          .filter(isCurrent)
          .map((item) => ({ group: group.key, item: item.key })),
      ),
  );

  // A group the page's first load opens (the router's first navigation, or
  // the first render without one) is open at once; later ones slide.
  const instant = ref(false);
  let loaded = false;

  // A row that becomes the current page opens its group. The same row
  // staying current (new counts, a page below it) leaves a group the reader
  // closed as it is.
  watch(
    [currentRows, routeReady],
    ([now, ready], previous) => {
      const firstLoad = !loaded;
      // The first run's `previous` is empty.
      const before: { item: Key }[] = previous[0] ?? [];
      const closed = now
        .filter((row) => !before.some((was) => was.item === row.item))
        .map((row) => row.group)
        .filter((key) => !expandedSet.value.has(key));

      loaded = ready;

      if (closed.length) {
        if (firstLoad) {
          instant.value = true;
          void nextTick(() => {
            instant.value = false;
          });
        }

        setExpanded([...expanded.value, ...new Set(closed)]);
      }
    },
    { immediate: true },
  );

  // After the fold control is clicked the pointer is still over the rail,
  // which would open it straight back. It opens on the next visit instead.
  function toggleCollapsed(): void {
    pointerInside.value = false;
    focusInside.value = false;
    emit('update:collapsed', !props.collapsed);
  }

  function onFocusout(event: FocusEvent): void {
    if (!menu.value?.contains(event.relatedTarget as Node | null)) {
      focusInside.value = false;
    }
  }

  function onSelect(item: SidebarItem): void {
    emit('select', item);

    if (isFloatingOpen.value) {
      emit('update:collapsed', true);
    }

    if (isDrawer.value) {
      layout?.closeSidebar();
    } else if (isCollapsed.value) {
      // Chosen from the rail: it folds back, as after the fold control. A
      // click leaves the focus on the row, which would keep it open over
      // the page.
      pointerInside.value = false;
      focusInside.value = false;
    }
  }

  // A floating menu registers with the layout, which then gives the page
  // the full width.
  const hiding = { id: menuId };

  watch(
    hidesWhole,
    (hides) => layout?.setHidingSidebar?.(hides ? hiding : null),
    { immediate: true },
  );

  onBeforeUnmount(() => {
    if (hidesWhole.value) {
      layout?.setHidingSidebar?.(null);
    }
  });

  // Hidden with the focus in it (its fold control, a key the app binds),
  // the focus goes to the button that shows it again: the one whose
  // `aria-controls` names the menu. A hidden menu is inert, out of the tab
  // order and the accessibility tree.
  function focusController(): void {
    const controller = [
      ...document.querySelectorAll<HTMLElement>('[aria-controls]'),
    ].find(
      (element) =>
        element.getAttribute('aria-controls') === menuId.value &&
        !menu.value?.contains(element) &&
        isShown(element),
    );

    controller?.focus();
  }

  // Open over the page, the menu closes on a click outside it and its tab,
  // and on Esc, which gives the focus to the tab.
  const trigger = ref<HTMLElement | null>(null);

  function onOutsidePointer(event: PointerEvent): void {
    const target = event.target as Node | null;

    if (!menu.value?.contains(target) && !trigger.value?.contains(target)) {
      emit('update:collapsed', true);
    }
  }

  function onFloatingKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !event.defaultPrevented) {
      event.preventDefault();
      emit('update:collapsed', true);
    }
  }

  watch(
    isFloatingOpen,
    (open) => {
      if (typeof document === 'undefined') {
        return;
      }

      if (open) {
        document.addEventListener('pointerdown', onOutsidePointer);
      } else {
        document.removeEventListener('pointerdown', onOutsidePointer);
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(() =>
    document.removeEventListener('pointerdown', onOutsidePointer),
  );

  // ⌘B / Ctrl+B opens and closes the floating menu. Opened from the
  // keyboard, the focus goes to the current page's row, or the first row.
  // Over another open dialog or panel it does not open; inside an editable
  // area the key is the editor's (bold).
  function onHotkey(event: KeyboardEvent): void {
    if (
      !props.hotkey ||
      !isFloating.value ||
      !(event.metaKey || event.ctrlKey) ||
      event.altKey ||
      event.shiftKey ||
      event.key.toLowerCase() !== 'b' ||
      (event.target as HTMLElement | null)?.isContentEditable
    ) {
      return;
    }

    if (props.collapsed && isPageHeld()) {
      return;
    }

    event.preventDefault();

    const opening = props.collapsed;

    emit('update:collapsed', !props.collapsed);

    if (opening) {
      void nextTick(() => {
        const row =
          menu.value?.querySelector<HTMLElement>('[aria-current="page"]') ??
          menu.value?.querySelector<HTMLElement>('a[href], button');

        row?.focus();
      });
    }
  }

  usePageKeydown(onHotkey);

  watch(isHidden, (hidden) => {
    if (hidden && menu.value?.contains(document.activeElement)) {
      void nextTick(focusController);
    }
  });

  // The drawer is a modal dialog while open: it takes focus, keeps Tab
  // inside, holds the page still under it, and gives focus back when it
  // closes, whether by Esc, a choice, or the window growing past a phone.
  const closeButton = ref<InstanceType<typeof CButton> | null>(null);
  const scroll = useScrollLock();
  const isDrawerOpen = computed(() => isDrawer.value && isOpen.value);
  let returnFocusTo: HTMLElement | null = null;

  function isShown(element: HTMLElement): boolean {
    return element.isConnected && (element.checkVisibility?.() ?? true);
  }

  function focusableInMenu(): HTMLElement[] {
    return menu.value ? tabbables(menu.value).filter(isShown) : [];
  }

  // A list opened from the drawer's head is teleported out of it: Tab
  // there is left to the list.
  function keepTabInside(event: KeyboardEvent): void {
    const focusable = focusableInMenu();
    const first = focusable[0];
    const last = focusable.at(-1);
    const active = document.activeElement;
    const lost = active === null || active === document.body;

    if (!first || !last) {
      event.preventDefault();
    } else if (event.shiftKey && (active === first || lost)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || lost)) {
      event.preventDefault();
      first.focus();
    }
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing) {
      return;
    }

    if (event.key === 'Escape') {
      layout?.closeSidebar();
    } else if (event.key === 'Tab') {
      keepTabInside(event);
    }
  }

  // The button that opened the drawer is gone when the window has grown
  // past a phone; the focus then stays in the menu, now a sidebar.
  function giveFocusBack(): void {
    if (
      returnFocusTo &&
      returnFocusTo !== document.body &&
      isShown(returnFocusTo)
    ) {
      returnFocusTo.focus();
    } else if (
      !isDrawer.value &&
      !menu.value?.contains(document.activeElement)
    ) {
      focusableInMenu()[0]?.focus();
    }

    returnFocusTo = null;
  }

  // After the render, so the focus goes to what is on screen by then.
  watch(
    isDrawerOpen,
    (open) => {
      if (open) {
        returnFocusTo = document.activeElement as HTMLElement | null;
        document.addEventListener('keydown', onKeydown);
        scroll.lock();
        (closeButton.value?.$el as HTMLElement | undefined)?.focus();
      } else {
        document.removeEventListener('keydown', onKeydown);
        scroll.unlock();
        giveFocusBack();
      }
    },
    { flush: 'post' },
  );

  onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div
    v-if="isDrawer"
    class="c-sidebar__scrim"
    :class="{ 'c-sidebar__scrim--open': isOpen }"
    @click="layout?.closeSidebar()"
  ></div>

  <CTooltip
    v-if="isFloating"
    placement="right"
    :show-delay="2000"
    :disabled="!hotkey"
  >
    <button
      ref="trigger"
      type="button"
      class="c-sidebar__trigger"
      :class="{ 'c-sidebar__trigger--open': isFloatingOpen }"
      :aria-label="collapsed ? words.open : words.close"
      :aria-expanded="!collapsed"
      :aria-controls="menuId"
      :aria-keyshortcuts="hotkey ? 'Meta+B Control+B' : undefined"
      @click="emit('update:collapsed', !collapsed)"
      @keydown="onFloatingKeydown"
    >
      <CIcon :name="collapsed ? 'panel-left-open' : 'panel-left-close'" />
    </button>

    <template #content>
      {{ collapsed ? words.open : words.close }}
      <CKbd keys="mod+b" />
    </template>
  </CTooltip>

  <nav
    v-bind="$attrs"
    :id="menuId"
    ref="menu"
    class="c-sidebar"
    :class="{
      'c-sidebar--floating': isFloating,
      'c-sidebar--hidden': isHidden,
      'c-sidebar--folded': isFolded,
      'c-sidebar--overlay': isOverlay,
      'c-sidebar--drawer': isDrawer,
      'c-sidebar--open': isDrawerOpen,
    }"
    :role="isDrawerOpen ? 'dialog' : undefined"
    :aria-modal="isDrawerOpen ? 'true' : undefined"
    :aria-label="words.label"
    :inert="(isDrawer && !isOpen) || isHidden ? true : undefined"
    @mouseenter="pointerInside = true"
    @mouseleave="pointerInside = false"
    @focusin="focusInside = true"
    @focusout="onFocusout"
    @keydown="isFloatingOpen && onFloatingKeydown($event)"
  >
    <div
      v-if="isDrawer"
      class="c-sidebar__drawer-head"
    >
      <div class="c-sidebar__brand">
        <slot name="brand"></slot>
      </div>

      <CButton
        ref="closeButton"
        class="c-sidebar__close"
        variant="ghost"
        size="sm"
        icon="x"
        :label="words.close"
        @click="layout?.closeSidebar()"
      />
    </div>

    <div
      v-if="$slots.header"
      class="c-sidebar__head"
    >
      <slot
        name="header"
        :folded="isFolded"
        :drawer="isDrawer"
        :hold="hold"
      ></slot>
    </div>

    <div class="c-sidebar__groups">
      <div
        v-for="(group, index) in visibleGroups"
        :key="group.key"
        class="c-sidebar__group"
        :class="{ 'c-sidebar__group--pinned': group.pinned }"
      >
        <button
          v-if="isFoldable(group)"
          :id="titleId(index)"
          type="button"
          class="c-sidebar__title c-sidebar__fold"
          :class="{ 'c-sidebar__fold--open': isGroupOpen(group) }"
          :aria-expanded="isGroupOpen(group)"
          :aria-controls="isGroupOpen(group) ? listId(index) : undefined"
          @click="toggleGroup(group.key)"
        >
          <CText
            class="c-sidebar__fold-label"
            eyebrow
          >
            {{ group.label }}
          </CText>
          <CIcon
            class="c-sidebar__chevron"
            name="chevron-down"
          />
        </button>

        <CText
          v-else-if="group.label"
          :id="titleId(index)"
          class="c-sidebar__title"
          tag="div"
          eyebrow
        >
          {{ group.label }}
        </CText>

        <CCollapseTransition
          :show="isGroupOpen(group)"
          :disabled="instant"
        >
          <ul
            :id="listId(index)"
            class="c-sidebar__list"
            :aria-labelledby="group.label ? titleId(index) : undefined"
          >
            <li
              v-for="item in group.children"
              :key="item.key"
            >
              <SidebarRow
                :item="item"
                :folded="isFolded"
                @select="onSelect"
              >
                <template
                  v-if="$slots['item-prefix']"
                  #start
                >
                  <slot
                    name="item-prefix"
                    :item="item"
                    :folded="isFolded"
                  ></slot>
                </template>
                <template
                  v-if="$slots['item-label']"
                  #label
                >
                  <slot
                    name="item-label"
                    :item="item"
                    :folded="isFolded"
                  ></slot>
                </template>
                <template
                  v-if="$slots['item-suffix']"
                  #end
                >
                  <slot
                    name="item-suffix"
                    :item="item"
                    :folded="isFolded"
                  ></slot>
                </template>
              </SidebarRow>
            </li>
          </ul>
        </CCollapseTransition>
      </div>
    </div>

    <div
      v-if="isDrawer && $slots['drawer-footer']"
      class="c-sidebar__drawer-foot"
    >
      <slot name="drawer-footer"></slot>
    </div>

    <div
      v-if="!isDrawer && $slots.footer"
      class="c-sidebar__extra"
    >
      <slot
        name="footer"
        :folded="isFolded"
      ></slot>
    </div>

    <div
      v-if="!isDrawer && !hidesWhole && collapsible"
      class="c-sidebar__foot"
    >
      <button
        type="button"
        class="c-sidebar__toggle"
        :aria-expanded="!collapsed"
        :title="collapsed ? words.expand : words.collapse"
        @click="toggleCollapsed"
      >
        <CIcon
          class="c-sidebar__toggle-icon"
          :name="collapsed ? 'chevrons-right' : 'chevrons-left'"
        />
        <span class="c-sidebar__toggle-label">{{
          collapsed ? words.expand : words.collapse
        }}</span>
      </button>
    </div>
  </nav>
</template>

<style scoped>
  .c-sidebar {
    position: relative;
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--sidebar-gap);
    box-sizing: border-box;
    width: var(--sidebar-width);
    padding: var(--sidebar-pad);
    overflow: hidden auto;
    scrollbar-width: thin;
    background: var(--sidebar-bg);
    border: var(--sidebar-border);
    border-radius: var(--sidebar-radius);
    transition:
      width var(--sidebar-motion),
      margin var(--sidebar-motion),
      box-shadow var(--sidebar-motion);
  }

  .c-sidebar::-webkit-scrollbar {
    width: var(--sidebar-scrollbar-w);
  }

  .c-sidebar::-webkit-scrollbar-thumb {
    background: var(--scrollbar-fg);
    border-radius: var(--scrollbar-radius);
  }

  .c-sidebar::-webkit-scrollbar-track {
    margin: var(--space-2) 0;
    background: transparent;
  }

  .c-sidebar__head {
    flex: none;
  }

  /* 24 px between groups, more than inside them, so each reads as one. */
  .c-sidebar__groups {
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    gap: var(--sidebar-group-gap);
  }

  .c-sidebar__group {
    display: flex;
    flex-direction: column;
    gap: var(--sidebar-row-gap);
  }

  /* The scope's own pages above, the app's own pages at the foot. */
  .c-sidebar__group--pinned {
    margin-top: auto;
  }

  /* A CText eyebrow in the theme's colour. */
  .c-sidebar__title {
    --text-eyebrow-fg: var(--sidebar-title-fg);

    position: relative;
    padding: 0 var(--sidebar-item-pad) var(--sidebar-title-gap);
    overflow: hidden;
    white-space: nowrap;
  }

  /* A title that folds its group: the same words, and at its end the
     accordion's chevron, turned up while the rows are open. As much room
     above the words as below, so the focus ring sits even round them; the
     margin keeps them where a plain title's are. */
  .c-sidebar__fold {
    display: flex;
    box-sizing: border-box;
    gap: var(--space-2);
    align-items: center;
    width: 100%;
    margin: calc(-1 * var(--sidebar-title-gap)) 0 0;
    padding-top: var(--sidebar-title-gap);
    font: inherit;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--radius-sm);
  }

  .c-sidebar__fold-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .c-sidebar__chevron {
    --icon-size: var(--ico-sm);

    flex: none;
    color: var(--sidebar-title-fg);
    transition:
      transform var(--dur-slow) var(--ease-out-soft),
      color 120ms var(--ease-out-soft);
  }

  .c-sidebar__fold--open .c-sidebar__chevron {
    transform: rotate(180deg);
  }

  .c-sidebar__fold:hover {
    --text-eyebrow-fg: var(--sidebar-item-fg-hover);
  }

  .c-sidebar__fold:hover .c-sidebar__chevron {
    color: var(--sidebar-item-fg-hover);
  }

  /* Transparent: forced colours draw it, as they drop the shadow. */
  .c-sidebar__fold:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    outline-offset: calc(-1 * var(--focus-ring-width));
    box-shadow: var(--ring-in);
  }

  .c-sidebar__list {
    display: flex;
    flex-direction: column;
    gap: var(--sidebar-row-gap);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .c-sidebar__extra {
    flex: none;
  }

  .c-sidebar__foot {
    flex: none;
    padding-top: var(--space-2);
    border-top: var(--bw-hair) solid var(--sidebar-rule);
  }

  /* Styled as a row, so it lines up with the icons above it. */
  .c-sidebar__toggle {
    --icon-size: var(--sidebar-icon);

    display: flex;
    box-sizing: border-box;
    gap: var(--space-3);
    align-items: center;
    width: 100%;
    height: var(--sidebar-item-h);
    padding: 0 var(--sidebar-item-pad);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--sidebar-item-fg);
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
    background: transparent;
    border: none;
    border-radius: var(--radius-sm);
    transition:
      background-color 120ms var(--ease-out-soft),
      color 120ms var(--ease-out-soft);
  }

  .c-sidebar__toggle-icon {
    color: var(--sidebar-icon-fg);
  }

  .c-sidebar__toggle:hover,
  .c-sidebar__toggle:hover .c-sidebar__toggle-icon {
    color: var(--sidebar-item-fg-hover);
  }

  .c-sidebar__toggle:hover {
    background: var(--sidebar-item-bg-hover);
    outline: var(--sidebar-item-outline-hover, none);
    outline-offset: calc(-1 * var(--bw-base));
  }

  .c-sidebar__toggle:active {
    background: var(--sidebar-item-bg-press);
  }

  .c-sidebar__toggle:focus-visible {
    outline: none;
    box-shadow: var(--ring-in);
  }

  .c-sidebar__toggle-label,
  .c-sidebar :deep(.c-sidebar-row__label),
  .c-sidebar :deep(.c-sidebar-row__count),
  .c-sidebar :deep(.c-sidebar-row__label ~ *) {
    transition: opacity var(--sidebar-motion);
  }

  /* ── Folded to the rail: only the width moves, the icons keep their
        place and the words fade. A title keeps its first letters, faded
        out to the right, so the groups stay apart. ── */

  .c-sidebar__title::before {
    position: absolute;
    inset: 0;
    content: '';
    background: linear-gradient(to left, var(--sidebar-bg) 30%, transparent);
    opacity: 0;
    transition: opacity var(--sidebar-motion);
  }

  .c-sidebar--folded {
    width: var(--sidebar-width-collapsed);
  }

  .c-sidebar--folded .c-sidebar__title::before {
    opacity: 1;
  }

  .c-sidebar--folded .c-sidebar__toggle-label,
  .c-sidebar--folded :deep(.c-sidebar-row__label),
  .c-sidebar--folded :deep(.c-sidebar-row__count),
  .c-sidebar--folded :deep(.c-sidebar-row__label ~ *) {
    opacity: 0;
  }

  /* Open over the page: the slot keeps the rail's width, so the page beside
     it does not move. */
  .c-sidebar--overlay {
    z-index: 1;
    margin-right: calc(var(--sidebar-width-collapsed) - var(--sidebar-width));
    box-shadow: var(--sidebar-shadow-peek);
  }

  /* ── `collapsedWidth` 0: the menu floats over the page and takes none
        of its room; collapsed, it slides off the screen to the left, out of
        sight once there. Its tab hangs at its right edge, or at the
        screen's edge while the menu is away. ── */

  .c-sidebar--floating {
    z-index: 1;
    margin-right: calc(
      -1 * (var(--sidebar-width) + var(--sidebar-float-inset))
    );
    margin-left: var(--sidebar-float-inset);
    box-shadow: var(--sidebar-shadow-peek);
    transition:
      transform var(--sidebar-motion),
      box-shadow var(--sidebar-motion);
  }

  .c-sidebar--floating.c-sidebar--hidden {
    visibility: hidden;
    box-shadow: none;
    transform: translateX(calc(-100% - var(--sidebar-float-inset)));
    transition:
      transform var(--sidebar-motion),
      box-shadow var(--sidebar-motion),
      visibility 0s 200ms;
  }

  /* The tab comes out from under the menu: its left part tucked below the
     menu's edge, the edge's shadow on it. Out of the flow, so it never moves the menu. Closed, it comes
     out from the screen's edge the same way. */
  .c-sidebar__trigger {
    --icon-size: var(--ico-md);

    position: absolute;
    top: var(--sidebar-trigger-top);
    left: calc(-1 * var(--sidebar-trigger-tuck));
    z-index: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: calc(var(--sidebar-trigger-w) + var(--sidebar-trigger-tuck));
    height: var(--sidebar-trigger-h);
    padding: 0 0 0 var(--sidebar-trigger-tuck);
    color: var(--sidebar-trigger-fg);
    cursor: pointer;
    background: var(--sidebar-trigger-bg);
    border: var(--sidebar-border);
    border-left: 0;
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
    box-shadow: var(--sidebar-trigger-shadow);
    transition:
      transform var(--sidebar-motion),
      color 120ms var(--ease-out-soft);
  }

  .c-sidebar__trigger:hover {
    color: var(--sidebar-trigger-fg-hover);
  }

  .c-sidebar__trigger:focus-visible {
    outline: none;
    box-shadow: var(--ring-in);
  }

  .c-sidebar__trigger--open {
    transform: translateX(
      calc(var(--sidebar-width) + var(--sidebar-float-inset))
    );
  }

  /* ── Phone: a drawer over the page and the header ── */

  .c-sidebar--drawer {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: var(--sidebar-z-drawer);
    width: var(--sidebar-drawer-width);
    height: 100dvh;
    padding: 0 var(--space-2) var(--space-2);
    border-width: 0;
    border-right: var(--sidebar-border);
    border-radius: 0;
    visibility: hidden;
    transform: translateX(-100%);
    transition:
      transform var(--sidebar-motion),
      visibility 0s 200ms;
  }

  .c-sidebar--drawer.c-sidebar--open {
    visibility: visible;
    transform: none;
    transition: transform var(--sidebar-motion);
  }

  .c-sidebar__drawer-head {
    display: flex;
    flex: none;
    gap: var(--space-2);
    align-items: center;
    height: var(--sidebar-drawer-head-h);
    margin: 0 calc(-1 * var(--space-2));
    padding: 0 var(--sidebar-close-inset) 0
      calc(var(--space-2) + var(--sidebar-item-pad));
    border-bottom: var(--bw-hair) solid var(--sidebar-rule);
  }

  .c-sidebar__brand {
    flex: 1;
    min-width: 0;
  }

  /* A 30 px cross with a 44 px place to press: a finger's minimum. */
  .c-sidebar__close::after {
    position: absolute;
    inset: calc((var(--btn-h-sm) - var(--btn-h-touch)) / 2);
    content: '';
  }

  .c-sidebar__drawer-foot {
    flex: none;
    padding-top: var(--space-3);
    border-top: var(--bw-hair) solid var(--sidebar-rule);
  }

  .c-sidebar__scrim {
    position: fixed;
    inset: 0;
    z-index: var(--sidebar-z-scrim);
    background: var(--sidebar-scrim);
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--sidebar-motion);
  }

  .c-sidebar__scrim--open {
    opacity: 1;
    pointer-events: auto;
  }
</style>
