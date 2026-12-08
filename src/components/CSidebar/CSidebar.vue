<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    ref,
    useId,
    useSlots,
    warn,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { tabbables } from '../../helpers/focus';
  import { useLayout } from '../../composables/useLayout';
  import {
    useRouteMatch,
    useRouteReady,
  } from '../../composables/useRouteMatch';
  import { useScrollLock } from '../../composables/useScrollLock';
  import type { Key } from '../../types/key';
  import type { SidebarGroup, SidebarItem } from '../../types/sidebar';
  import CButton from '../CButton/CButton.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CText from '../CText/CText.vue';
  import SidebarRow from './SidebarRow.vue';

  // Two roots on a phone (the scrim and the menu): attributes go to the menu.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to its `<nav>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'onSelect'> {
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

    /**
     * The keys of the open groups among those with `collapsible`. Bind it
     * with `v-model:expandedKeys` and store it yourself if it should survive
     * a reload. Left out, every group starts open. A group that comes to
     * hold the current page opens itself.
     */
    expandedKeys?: Key[];

    /** Accessible name of the menu. */
    ariaLabel?: string;

    /** The fold control's text while the menu is open. */
    collapseText?: string;

    /** The fold control's text while the menu is folded. */
    expandText?: string;

    /** Accessible name of the drawer's close button on a phone. */
    closeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    collapsed: false,
    collapsible: true,
    expandedKeys: undefined,
    ariaLabel: 'Main',
    collapseText: 'Collapse',
    expandText: 'Expand',
    closeLabel: 'Close menu',
  });

  const emit = defineEmits<{
    'update:collapsed': [collapsed: boolean];
    /**
     * `v-model:expandedKeys`: a heading was clicked, or the group holding
     * the current page opened itself.
     */
    'update:expandedKeys': [keys: Key[]];
    /** A row was chosen. Rows with neither `to` nor `href` only emit this. */
    select: [item: SidebarItem];
  }>();

  defineSlots<{
    /**
     * Above the groups: a scope or workspace switch, or on a phone a status
     * row under the drawer's brand. `folded` says the menu is a rail (show
     * only a tile), `drawer` that it is the phone drawer.
     */
    header?: (props: {
      folded: boolean;
      drawer: boolean;
      /**
       * Keeps the folded menu open over the page while `true`: call it with
       * `true` when a menu inside the head opens, and `false` when it closes.
       */
      hold: (held: boolean) => void;
    }) => unknown;
    /** Under the groups, above the fold control: a version, a user card. */
    footer?: (props: { folded: boolean }) => unknown;
    /** Phone only: the drawer's top row, beside the close button. */
    brand?: () => unknown;
    /** Phone only: the drawer's foot, where a desktop has the footer. */
    'drawer-footer'?: () => unknown;
    /**
     * A row's start, in place of its icon. A menu that folds needs
     * something here: the rail shows nothing else.
     */
    'item-prefix'?: (props: { item: SidebarItem; folded: boolean }) => unknown;
    /** A row's name with markup of its own. */
    'item-label'?: (props: { item: SidebarItem; folded: boolean }) => unknown;
    /** A row's end, in place of its count: a dot, a tag. Hidden on the rail. */
    'item-suffix'?: (props: { item: SidebarItem; folded: boolean }) => unknown;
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
    :aria-label="ariaLabel"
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
      v-if="!isDrawer && collapsible"
      class="c-sidebar__foot"
    >
      <button
        type="button"
        class="c-sidebar__toggle"
        :aria-expanded="!collapsed"
        :title="collapsed ? expandText : collapseText"
        @click="toggleCollapsed"
      >
        <CIcon
          class="c-sidebar__toggle-icon"
          :name="collapsed ? 'chevrons-right' : 'chevrons-left'"
        />
        <span class="c-sidebar__toggle-label">{{
          collapsed ? expandText : collapseText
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
