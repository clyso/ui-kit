<script setup lang="ts">
  import {
    computed,
    onBeforeUnmount,
    onBeforeUpdate,
    onMounted,
    onUpdated,
    provide,
    readonly,
    ref,
    useId,
    useSlots,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { LAYOUT_INJECTION_KEY } from '../../composables/useLayout';
  import {
    DEFAULT_MOBILE_BREAKPOINT,
    claimMobileBreakpoint,
    useViewport,
  } from '../../composables/useViewport';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * Below this window width (768 by default, the design system's) the app
     * takes its phone layout: the header
     * sticks, the menu becomes a drawer and the bottom bar shows. Applies to
     * `useViewport()` across the app too.
     */
    breakpoint?: number;

    /**
     * Text of the link a keyboard user meets first, which jumps over the top
     * bar and the menu to the page. Translate it with the rest of the app.
     */
    skipLinkText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    breakpoint: DEFAULT_MOBILE_BREAKPOINT,
    skipLinkText: 'Skip to content',
  });

  defineSlots<{
    /** The header, full width above everything. */
    header?: () => unknown;
    /** The side menu. Leave it out for an app or a page with no menu. */
    sidebar?: () => unknown;
    /** The page. */
    default?: () => unknown;
    /** Under the page, pushed to the bottom of the screen on a short page. */
    footer?: () => unknown;
    /**
     * Phone only: a bar floating over the bottom of the page, usually a
     * `CBottomBar`. The slot lets no taps through by itself: what goes in it
     * sets `pointer-events: auto` on what should take them. While it shows,
     * the page keeps `--layout-bottombar-room` free under it; a bar the
     * page sticks to the bottom itself (a save bar) sits that high.
     */
    bottombar?: () => unknown;
  }>();

  const slots = useSlots();
  const mainId = useId();

  const releaseBreakpoint = claimMobileBreakpoint(
    computed(() => props.breakpoint),
  );

  const { isMobile } = useViewport();

  const isSidebarOpen = ref(false);
  const isHeaderSheetOpen = ref(false);

  // Slots are not reactive; re-read on every update of the layout.
  const hasSidebar = ref(slots.sidebar !== undefined);

  onBeforeUpdate(() => {
    hasSidebar.value = slots.sidebar !== undefined;
  });

  watch(isMobile, (mobile) => {
    if (!mobile) {
      isSidebarOpen.value = false;
    }
  });

  provide(LAYOUT_INJECTION_KEY, {
    isMobile,
    hasSidebar: readonly(hasSidebar),
    isSidebarOpen: readonly(isSidebarOpen),
    openSidebar: () => {
      isSidebarOpen.value = true;
    },
    closeSidebar: () => {
      isSidebarOpen.value = false;
    },
    toggleSidebar: () => {
      isSidebarOpen.value = !isSidebarOpen.value;
    },
    setHeaderSheet: (open: boolean) => {
      isHeaderSheetOpen.value = open;
    },
  });

  // The menu sticks below the header and grows up into the room the bar
  // frees as the page scrolls, its foot always one gutter off the screen's
  // bottom. CSS alone cannot follow a bar that scrolls away.
  const header = ref<HTMLElement | null>(null);
  const railTop = ref(0);
  let headerHeight = 0;
  let frame = 0;
  let observer: ResizeObserver | null = null;

  function place(): void {
    frame = 0;
    railTop.value = Math.max(0, headerHeight - window.scrollY);
  }

  // Read on every render, not cached: a slot can come and go with a `v-if`.
  const hasBottombar = (): boolean =>
    isMobile.value && slots.bottombar !== undefined;

  // On a phone the header sticks and the bottom bar floats over the page:
  // what takes the focus (Tab, a link to a section) scrolls clear of both.
  // The page itself scrolls, so the room is kept on <html>, and given back
  // as it was when the layout goes.
  let pageScrollPadding: { top: string; bottom: string } | null = null;

  function padScroll(): void {
    if (!pageScrollPadding) {
      return;
    }

    const style = document.documentElement.style;

    style.scrollPaddingTop = isMobile.value
      ? `${headerHeight}px`
      : pageScrollPadding.top;
    style.scrollPaddingBottom = hasBottombar()
      ? 'calc(var(--layout-bottombar-room) + env(safe-area-inset-bottom, 0px))'
      : pageScrollPadding.bottom;
  }

  function onScroll(): void {
    if (frame === 0) {
      frame = window.requestAnimationFrame(place);
    }
  }

  onMounted(() => {
    if (header.value && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(([entry]) => {
        headerHeight = entry?.contentRect.height ?? 0;
        place();
        padScroll();
      });
      observer.observe(header.value);
    }

    headerHeight = header.value?.offsetHeight ?? 0;
    place();
    window.addEventListener('scroll', onScroll, { passive: true });

    const style = document.documentElement.style;

    pageScrollPadding = {
      top: style.scrollPaddingTop,
      bottom: style.scrollPaddingBottom,
    };
    padScroll();
  });

  // The header turns sticky, the bottom bar comes and goes with a `v-if`.
  watch(isMobile, () => padScroll(), { flush: 'post' });
  onUpdated(padScroll);

  onBeforeUnmount(() => {
    releaseBreakpoint();
    observer?.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.cancelAnimationFrame(frame);

    if (pageScrollPadding) {
      document.documentElement.style.scrollPaddingTop = pageScrollPadding.top;
      document.documentElement.style.scrollPaddingBottom =
        pageScrollPadding.bottom;
    }
  });

  // The link keeps its `href` for what it is, but moves the focus itself: a
  // hash router would take `#v-0` for a route and drop the page.
  const main = ref<HTMLElement | null>(null);

  function skipToMain(): void {
    main.value?.focus();
  }
</script>

<template>
  <div
    class="c-layout"
    :class="{
      'c-layout--mobile': isMobile,
      'c-layout--with-bottombar': hasBottombar(),
    }"
    :style="{ '--_rail-top': `${railTop}px` }"
  >
    <a
      class="c-layout__skip"
      :href="`#${mainId}`"
      @click.prevent="skipToMain"
      >{{ skipLinkText }}</a
    >

    <div
      v-if="$slots.header"
      ref="header"
      class="c-layout__header"
      :class="{ 'c-layout__header--sheet-open': isHeaderSheetOpen }"
    >
      <slot name="header"></slot>
    </div>

    <div
      class="c-layout__body"
      :class="{ 'c-layout__body--no-rail': !$slots.sidebar }"
    >
      <div
        v-if="$slots.sidebar"
        class="c-layout__rail"
      >
        <slot name="sidebar"></slot>
      </div>

      <div class="c-layout__column">
        <main
          :id="mainId"
          ref="main"
          class="c-layout__main"
          tabindex="-1"
        >
          <slot></slot>
        </main>

        <div
          v-if="$slots.footer"
          class="c-layout__footer"
        >
          <slot name="footer"></slot>
        </div>
      </div>
    </div>

    <div
      v-if="hasBottombar()"
      class="c-layout__bottombar"
    >
      <slot name="bottombar"></slot>
    </div>
  </div>
</template>

<style>
  /* A scrollbar that comes and goes must not shift the layout: the page is
     the one scroll container, and its gutter is always kept. */
  html:has(.c-layout) {
    scrollbar-gutter: stable;
  }
</style>

<style scoped>
  .c-layout {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    background: var(--layout-bg);
  }

  .c-layout__skip {
    position: absolute;
    top: var(--space-2);
    left: var(--space-2);
    z-index: var(--layout-z-skip);
    padding: var(--space-2) var(--space-3);
    font-size: var(--d-text-base);
    color: var(--layout-skip-fg);
    background: var(--layout-skip-bg);
    border-radius: var(--radius-sm);
    transform: translateY(-200%);
  }

  .c-layout__skip:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
    transform: none;
  }

  .c-layout__header {
    flex: none;
  }

  .c-layout__body {
    display: flex;
    flex: 1 0 auto;
    align-items: flex-start;
    padding: var(--layout-gap) 0 var(--layout-gutter) var(--layout-gutter);
  }

  /* No menu, no gutter for it: the page stands in the middle of the window. */
  .c-layout__body--no-rail {
    padding-left: 0;
  }

  .c-layout__rail {
    position: sticky;
    top: var(--layout-gutter);
    z-index: var(--layout-z-rail);
    display: flex;
    flex: none;
    height: calc(
      100dvh - max(var(--layout-gutter), var(--_rail-top) + var(--layout-gap)) -
        var(--layout-gutter)
    );
  }

  /* `1 1 0`, not auto: a page holding a wide table would otherwise ask for
     its full width and squeeze the menu. */
  .c-layout__column {
    display: flex;
    flex: 1 1 0;
    flex-direction: column;
    align-self: stretch;
    min-width: 0;
  }

  .c-layout__main {
    flex: 1 0 auto;
    padding: var(--layout-gap) var(--layout-main-pad-x) 0;
  }

  .c-layout__main:focus {
    outline: none;
  }

  .c-layout__footer {
    flex: none;
    padding: 0 var(--layout-main-pad-x);
  }

  /* ── Phone ── */

  .c-layout--mobile .c-layout__header {
    position: sticky;
    top: 0;
    z-index: var(--layout-z-header);
    background: var(--layout-bg);
    border-bottom: var(--bw-hair) solid var(--layout-header-line);
  }

  /* The header's sheet open: it is the header's menu, and what opens from it
     (a list, a popover) lives inside the header, so the header rises to the
     menus' layer, over the bottom bar and the toasts. */
  .c-layout--mobile .c-layout__header--sheet-open {
    z-index: var(--layout-z-header-open);
  }

  .c-layout--mobile .c-layout__body {
    padding: 0;
  }

  /* The menu leaves the flow; it is a drawer over the page now. */
  .c-layout--mobile .c-layout__rail {
    display: contents;
  }

  .c-layout--mobile .c-layout__main {
    padding: var(--layout-main-pad-x-mobile);
  }

  .c-layout--mobile .c-layout__footer {
    padding: 0 var(--layout-main-pad-x-mobile);
  }

  .c-layout--with-bottombar .c-layout__column {
    padding-bottom: calc(
      var(--layout-bottombar-room) + env(safe-area-inset-bottom, 0px)
    );
  }

  .c-layout__bottombar {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: var(--layout-z-header);
    pointer-events: none;
  }
</style>
