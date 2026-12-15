<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type { AnchorItem } from '../../types/anchor';
  import { useLocale } from '../../i18n/useLocale';

  // Native attributes (`HTMLAttributes`) go to its root `<nav>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'onClick'> {
    /** The sections, in the order they appear on the page. An entry's `children` are its subsections, shown one level deeper. */
    items: AnchorItem[];

    /**
     * Distance from the top, in pixels, that counts as the top of the
     * content. A section is highlighted when its heading passes this line,
     * and a click scrolls the section to it. Set it to the height of a
     * sticky header above the content.
     */
    offset?: number;

    /**
     * The element that scrolls the sections, or a CSS selector for it.
     * When left out, the window scrolls.
     */
    container?: HTMLElement | string;

    /**
     * A click also writes the section's `id` into the page URL (`#id`), so
     * the link can be shared. Turn it off in an app whose router uses the
     * hash itself.
     */
    hash?: boolean;

    /**
     * The accessible name of the list, read by screen readers. When left
     * out, the locale's text is used ("On this page" in English).
     */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    offset: 0,
    container: undefined,
    hash: true,
    ariaLabel: undefined,
  });

  /** The `id` of the section in view. It changes as the page scrolls and when an entry is clicked; bind it to know where the reader is. */
  const active = defineModel<string | undefined>({
    default: undefined,
  });

  const emit = defineEmits<{
    /** An entry was clicked, and the page scrolls to its section. Receives the section's `id`. */
    click: [id: string];
  }>();

  // Every id, in the page's order, children after their parent.
  const locale = useLocale();

  const label = computed(() => props.ariaLabel ?? locale.value.anchor.label);

  const ids = computed(() =>
    props.items.flatMap((item) => [
      item.id,
      ...(item.children ?? []).map((child) => child.id),
    ]),
  );

  // A little more than the offset, so a section just scrolled to by a
  // click counts as reached despite rounding.
  const SLACK = 8;

  function scroller(): HTMLElement | Window | null {
    if (typeof window === 'undefined') {
      return null;
    }

    if (typeof props.container === 'string') {
      return document.querySelector<HTMLElement>(props.container);
    }

    return props.container ?? window;
  }

  function topOf(box: HTMLElement | Window): number {
    return box instanceof Window ? 0 : box.getBoundingClientRect().top;
  }

  // Scrolled to the end of something that does scroll: content that fits
  // is not "at the bottom".
  function atBottom(box: HTMLElement | Window): boolean {
    if (box instanceof Window) {
      const height = document.documentElement.scrollHeight;

      return (
        height > window.innerHeight + 2 &&
        window.innerHeight + window.scrollY >= height - 2
      );
    }

    return (
      box.scrollHeight > box.clientHeight + 2 &&
      box.scrollTop + box.clientHeight >= box.scrollHeight - 2
    );
  }

  // The last section whose top has passed the line; at the very bottom,
  // the last one, which may be too short ever to reach the line.
  let listening: HTMLElement | Window | null = null;

  // A clicked section stays lit while the page scrolls to it: the scroll
  // passes the sections in between, and a short last section may never
  // reach the line at all.
  let pinned: HTMLElement | Window | null = null;
  let unpinTimer: ReturnType<typeof setTimeout> | undefined;

  function unpin(): void {
    clearTimeout(unpinTimer);
    pinned?.removeEventListener('scrollend', unpin);
    pinned = null;
  }

  function pin(box: HTMLElement | Window): void {
    unpin();
    pinned = box;
    box.addEventListener('scrollend', unpin, { once: true });
    // Where `scrollend` is not sent, and when nothing had to scroll.
    unpinTimer = setTimeout(unpin, 1000);
  }

  function measure(): void {
    const box = scroller();

    if (!box || pinned !== null) {
      return;
    }

    const line = topOf(box) + props.offset + SLACK;
    let current: string | undefined;

    for (const id of ids.value) {
      const element = document.getElementById(id);

      if (element && element.getBoundingClientRect().top <= line) {
        current = id;
      }
    }

    if (atBottom(box) && ids.value.length) {
      const last = ids.value.at(-1);

      if (last && document.getElementById(last)) {
        current = last;
      }
    }

    current ??= ids.value.find((id) => document.getElementById(id));

    if (current !== active.value) {
      active.value = current;
    }
  }

  let frame: number | undefined;

  function onScroll(): void {
    if (frame === undefined) {
      frame = requestAnimationFrame(() => {
        frame = undefined;
        measure();
      });
    }
  }

  function listen(): void {
    listening?.removeEventListener('scroll', onScroll);
    listening = scroller();
    listening?.addEventListener('scroll', onScroll, { passive: true });
    measure();
  }

  onMounted(() => {
    listen();
    window.addEventListener('resize', onScroll, { passive: true });
  });

  onBeforeUnmount(() => {
    unpin();
    listening?.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);

    if (frame !== undefined) {
      cancelAnimationFrame(frame);
    }
  });

  watch(() => props.container, listen);
  // Through the same frame as a scroll, so an unmount cancels it.
  watch(ids, onScroll);

  function go(id: string, event: MouseEvent): void {
    // A new tab or window keeps the link's own behaviour.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) {
      return;
    }

    const target = document.getElementById(id);
    const box = scroller();

    if (!target || !box) {
      return;
    }

    event.preventDefault();

    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const distance =
      target.getBoundingClientRect().top - topOf(box) - props.offset;

    active.value = id;
    pin(box);
    box.scrollBy({ top: distance, behavior: reduced ? 'auto' : 'smooth' });
    emit('click', id);

    if (props.hash) {
      history.replaceState(history.state, '', `#${encodeURIComponent(id)}`);
    }

    // Focus follows, for the keyboard: the section is where reading goes.
    // A heading takes it only with a tab index.
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }

    target.focus({ preventScroll: true });
  }
</script>

<template>
  <nav
    class="c-anchor"
    :aria-label="label"
  >
    <ul class="c-anchor__list">
      <template
        v-for="item in items"
        :key="item.id"
      >
        <li>
          <a
            class="c-anchor__link"
            :class="{ 'c-anchor__link--active': item.id === active }"
            :href="`#${item.id}`"
            :aria-current="item.id === active ? 'location' : undefined"
            @click="go(item.id, $event)"
            >{{ item.title }}</a
          >
          <ul
            v-if="item.children?.length"
            class="c-anchor__list c-anchor__list--nested"
          >
            <li
              v-for="child in item.children"
              :key="child.id"
            >
              <a
                class="c-anchor__link"
                :class="{ 'c-anchor__link--active': child.id === active }"
                :href="`#${child.id}`"
                :aria-current="child.id === active ? 'location' : undefined"
                @click="go(child.id, $event)"
                >{{ child.title }}</a
              >
            </li>
          </ul>
        </li>
      </template>
    </ul>
  </nav>
</template>

<style scoped>
  /* A rail down the left; the section in view lights its piece of it. */
  .c-anchor {
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
  }

  .c-anchor__list {
    padding: 0;
    margin: 0;
    list-style: none;
    border-left: var(--anchor-rail);
  }

  .c-anchor__list--nested {
    border-left: 0;
  }

  .c-anchor__link {
    display: block;
    padding: var(--anchor-link-py) 0 var(--anchor-link-py) var(--anchor-link-px);
    margin-left: calc(-1 * var(--anchor-rail-w));
    line-height: 1.4;
    color: var(--anchor-fg);
    text-decoration: none;
    overflow-wrap: anywhere;
    border-left: var(--anchor-rail-w) solid transparent;
    transition:
      color 120ms,
      border-color 120ms;
  }

  .c-anchor__list--nested .c-anchor__link {
    padding-left: var(--anchor-nested-px);
  }

  .c-anchor__link:hover {
    color: var(--anchor-fg-hover);
  }

  .c-anchor__link:focus-visible {
    border-radius: var(--radius-sm);
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-in);
  }

  .c-anchor__link--active {
    color: var(--anchor-active-fg);
    border-left-color: var(--anchor-active);
  }
</style>
