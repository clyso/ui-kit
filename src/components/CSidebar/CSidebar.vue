<script setup lang="ts">
  import {
    computed,
    onBeforeUnmount,
    ref,
    useId,
    useSlots,
    warn,
    watch,
  } from 'vue';
  import { useLayout } from '../../composables/useLayout';
  import { useScrollLock } from '../../composables/useScrollLock';
  import type { SidebarGroup, SidebarItem } from '../../types/sidebar';
  import CButton from '../CButton/CButton.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import SidebarRow from './SidebarRow.vue';

  // Two roots on a phone (the scrim and the menu): attributes go to the menu.
  defineOptions({ inheritAttrs: false });

  interface Props {
    /**
     * The menu, as data: groups of rows, each with a label, an icon, a `to`
     * or `href`, and an optional count. Hidden rows are left out, and so is
     * a group with nothing left to show.
     */
    groups: SidebarGroup[];

    /**
     * Folded to a rail of icons. Pointing at the rail, or tabbing into it,
     * opens it over the page. Bind it with `v-model:collapsed` and store it
     * yourself if it should survive a reload.
     */
    collapsed?: boolean;

    /**
     * Show the fold control at the foot. Turn it off for a menu that never
     * folds, or when the app folds it from elsewhere (a button in the top
     * bar bound to the same `collapsed`).
     */
    collapsible?: boolean;

    /** Accessible name of the menu. */
    label?: string;

    /** The fold control's text while the menu is open. */
    collapseLabel?: string;

    /** The fold control's text while the menu is folded. */
    expandLabel?: string;

    /** Accessible name of the drawer's close button on a phone. */
    closeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    collapsed: false,
    collapsible: true,
    label: 'Main',
    collapseLabel: 'Collapse',
    expandLabel: 'Expand',
    closeLabel: 'Close menu',
  });

  const emit = defineEmits<{
    'update:collapsed': [collapsed: boolean];
    /** A row was chosen. Rows with neither `to` nor `href` only emit this. */
    select: [item: SidebarItem];
  }>();

  defineSlots<{
    /**
     * Above the groups: a scope or workspace switch, or on a phone a status
     * row under the drawer's brand. `folded` says the menu is a rail (show
     * only a tile), `drawer` that it is the phone drawer.
     */
    head?: (props: {
      folded: boolean;
      drawer: boolean;
      /**
       * Keeps the folded menu open over the page while `true`: call it with
       * `true` when a menu inside the head opens, and `false` when it closes.
       */
      hold: (held: boolean) => void;
    }) => unknown;
    /** Under the groups, above the fold control: a version, a user card. */
    foot?: (props: { folded: boolean }) => unknown;
    /** Phone only: the drawer's top row, beside the close button. */
    brand?: () => unknown;
    /** Phone only: the drawer's foot, where a desktop has the footer. */
    'drawer-foot'?: () => unknown;
    /**
     * A row's start, in place of its icon. A menu that folds needs
     * something here: the rail shows nothing else.
     */
    'item-start'?: (props: { item: SidebarItem; folded: boolean }) => unknown;
    /** A row's name with markup of its own. */
    'item-label'?: (props: { item: SidebarItem; folded: boolean }) => unknown;
    /** A row's end, in place of its count: a dot, a tag. Hidden on the rail. */
    'item-end'?: (props: { item: SidebarItem; folded: boolean }) => unknown;
  }>();

  const layout = useLayout();
  const idPrefix = useId();
  const slots = useSlots();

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
      // The phone's drawer never folds.
      if (
        (!collapsible && !collapsed) ||
        slots['item-start'] ||
        layout?.isMobile.value
      ) {
        return;
      }

      const bare = groups
        .flatMap((group) => group.items)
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
  const isCollapsed = computed(() => props.collapsed && !isDrawer.value);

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
        items: group.items.filter((item) => !item.hidden),
      }))
      .filter((group) => group.items.length > 0),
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

  // The drawer is a modal dialog while open: it takes focus, keeps Tab
  // inside, holds the page still under it, and gives focus back when it
  // closes, whether by Esc, a choice, or the window growing past a phone.
  const closeButton = ref<InstanceType<typeof CButton> | null>(null);
  const scroll = useScrollLock();
  const isDrawerOpen = computed(() => isDrawer.value && isOpen.value);
  let returnFocusTo: HTMLElement | null = null;

  const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function isShown(element: HTMLElement): boolean {
    return element.isConnected && (element.checkVisibility?.() ?? true);
  }

  function focusableInMenu(): HTMLElement[] {
    return [
      ...(menu.value?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []),
    ].filter(isShown);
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

  <nav
    v-bind="$attrs"
    ref="menu"
    class="c-sidebar"
    :class="{
      'c-sidebar--folded': isFolded,
      'c-sidebar--overlay': isOverlay,
      'c-sidebar--drawer': isDrawer,
      'c-sidebar--open': isDrawerOpen,
    }"
    :role="isDrawerOpen ? 'dialog' : undefined"
    :aria-modal="isDrawerOpen ? 'true' : undefined"
    :aria-label="label"
    :inert="isDrawer && !isOpen ? true : undefined"
    @mouseenter="pointerInside = true"
    @mouseleave="pointerInside = false"
    @focusin="focusInside = true"
    @focusout="onFocusout"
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
        :label="closeLabel"
        @click="layout?.closeSidebar()"
      />
    </div>

    <div
      v-if="$slots.head"
      class="c-sidebar__head"
    >
      <slot
        name="head"
        :folded="isFolded"
        :drawer="isDrawer"
        :hold="hold"
      ></slot>
    </div>

    <div class="c-sidebar__groups">
      <div
        v-for="group in visibleGroups"
        :key="group.key"
        class="c-sidebar__group"
        :class="{ 'c-sidebar__group--pinned': group.pinned }"
      >
        <div
          v-if="group.title"
          :id="`${idPrefix}-${group.key}`"
          class="c-sidebar__title"
        >
          {{ group.title }}
        </div>

        <ul
          class="c-sidebar__list"
          :aria-labelledby="
            group.title ? `${idPrefix}-${group.key}` : undefined
          "
        >
          <li
            v-for="item in group.items"
            :key="item.key"
          >
            <SidebarRow
              :item="item"
              :folded="isFolded"
              @select="onSelect"
            >
              <template
                v-if="$slots['item-start']"
                #start
              >
                <slot
                  name="item-start"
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
                v-if="$slots['item-end']"
                #end
              >
                <slot
                  name="item-end"
                  :item="item"
                  :folded="isFolded"
                ></slot>
              </template>
            </SidebarRow>
          </li>
        </ul>
      </div>
    </div>

    <div
      v-if="isDrawer && $slots['drawer-foot']"
      class="c-sidebar__drawer-foot"
    >
      <slot name="drawer-foot"></slot>
    </div>

    <div
      v-if="!isDrawer && $slots.foot"
      class="c-sidebar__extra"
    >
      <slot
        name="foot"
        :folded="isFolded"
      ></slot>
    </div>

    <div
      v-if="!isDrawer && collapsible"
      class="c-sidebar__foot"
    >
      <button
        type="button"
        class="c-sidebar__toggle"
        :aria-expanded="!collapsed"
        :title="collapsed ? expandLabel : collapseLabel"
        @click="toggleCollapsed"
      >
        <CIcon
          class="c-sidebar__toggle-icon"
          :name="collapsed ? 'chevrons-right' : 'chevrons-left'"
        />
        <span class="c-sidebar__toggle-label">{{
          collapsed ? expandLabel : collapseLabel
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
    width: 3px;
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
    gap: 2px;
  }

  /* The scope's own pages above, the app's own pages at the foot. */
  .c-sidebar__group--pinned {
    margin-top: auto;
  }

  .c-sidebar__title {
    position: relative;
    padding: 0 var(--sidebar-item-pad) 6px;
    overflow: hidden;
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--sidebar-title-fg);
  }

  .c-sidebar__list {
    display: flex;
    flex-direction: column;
    gap: 2px;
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
    font-size: var(--fs-sm);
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
    outline-offset: -2px;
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
    padding: 0 6px 0 calc(var(--space-2) + var(--sidebar-item-pad));
    border-bottom: var(--bw-hair) solid var(--sidebar-rule);
  }

  .c-sidebar__brand {
    flex: 1;
    min-width: 0;
  }

  /* A 30 px cross with a 44 px place to press: a finger's minimum. */
  .c-sidebar__close::after {
    position: absolute;
    inset: -7px;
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
