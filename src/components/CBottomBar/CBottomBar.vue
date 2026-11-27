<script setup lang="ts">
  import { computed, resolveComponent, warn } from 'vue';
  import type { FunctionalComponent } from 'vue';
  import { useRouteMatch } from '../../composables/useRouteMatch';
  import type { BottomBarItem } from '../../types/bottom-bar';
  import CIcon from '../CIcon/CIcon.vue';

  interface Props {
    /**
     * The few places a phone user goes most, two to five: the rest of the
     * app is in the menu drawer. Each is a page (`to`) or an action.
     */
    items: BottomBarItem[];

    /** Accessible name of the bar. */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    ariaLabel: 'Main places',
  });

  const emit = defineEmits<{
    /** An item was chosen. A `to` item also navigates. */
    select: [item: BottomBarItem];
  }>();

  const matches = useRouteMatch();

  const visible = computed(() => props.items.filter((item) => !item.hidden));

  // Takes RouterLink's place when no router is installed: the same slot,
  // with the address as it is given and the browser to follow it.
  const PlainLink: FunctionalComponent<{ to: unknown }> = (
    linkProps,
    { slots },
  ) =>
    slots.default?.({
      href: typeof linkProps.to === 'string' ? linkProps.to : undefined,
      navigate: () => undefined,
      route: { path: '' },
    });

  PlainLink.props = ['to', 'custom'];

  const routerLink = computed(() => {
    if (!visible.value.some((item) => item.to !== undefined)) {
      return null;
    }

    const resolved = resolveComponent('RouterLink');

    if (typeof resolved !== 'string') {
      return resolved;
    }

    warn('CBottomBar: `to` needs vue-router installed; drawn as a plain link.');

    return PlainLink;
  });

  function isActive(item: BottomBarItem, path?: string): boolean {
    return item.active ?? (path !== undefined && matches(path, item.match));
  }

  function showsCount(item: BottomBarItem): boolean {
    return item.count !== undefined && item.count > 0;
  }
</script>

<template>
  <div class="c-bottom-bar">
    <!-- The page fades out under the bar, so what scrolls beneath it does
         not show through. -->
    <div
      class="c-bottom-bar__fade"
      aria-hidden="true"
    ></div>

    <nav
      class="c-bottom-bar__bar"
      :aria-label="ariaLabel"
      :style="{ '--_count': visible.length }"
    >
      <template
        v-for="item in visible"
        :key="item.key"
      >
        <component
          :is="routerLink"
          v-if="item.to !== undefined && routerLink"
          v-slot="{ href, navigate, route }"
          :to="item.to"
          custom
        >
          <a
            class="c-bottom-bar__item"
            :class="{
              'c-bottom-bar__item--active': isActive(item, route.path),
            }"
            :href="href"
            :aria-current="isActive(item, route.path) ? 'page' : undefined"
            @click="
              navigate($event);
              emit('select', item);
            "
          >
            <CIcon
              class="c-bottom-bar__icon"
              :name="item.icon"
            />
            <span class="c-bottom-bar__label">{{ item.label }}</span>
            <span
              v-if="showsCount(item)"
              class="c-bottom-bar__count"
              :class="`c-bottom-bar__count--${item.countColor ?? 'primary'}`"
              ><span aria-hidden="true">{{ item.count }}</span
              ><span class="c-bottom-bar__sr">{{
                item.countLabel ?? item.count
              }}</span></span
            >
          </a>
        </component>

        <button
          v-else
          type="button"
          class="c-bottom-bar__item"
          :class="{ 'c-bottom-bar__item--active': isActive(item) }"
          :aria-pressed="item.active === undefined ? undefined : item.active"
          @click="emit('select', item)"
        >
          <CIcon
            class="c-bottom-bar__icon"
            :name="item.icon"
          />
          <span class="c-bottom-bar__label">{{ item.label }}</span>
          <span
            v-if="showsCount(item)"
            class="c-bottom-bar__count"
            :class="`c-bottom-bar__count--${item.countColor ?? 'primary'}`"
            ><span aria-hidden="true">{{ item.count }}</span
            ><span class="c-bottom-bar__sr">{{
              item.countLabel ?? item.count
            }}</span></span
          >
        </button>
      </template>
    </nav>
  </div>
</template>

<style scoped>
  /* Only the bar takes the pointer; the fade and the gap round the bar let
     taps through to the page. */
  .c-bottom-bar {
    position: relative;
    display: flex;
    justify-content: center;
    padding-bottom: calc(
      var(--bottom-bar-gap) + env(safe-area-inset-bottom, 0px)
    );
    pointer-events: none;
  }

  .c-bottom-bar__fade {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: calc(var(--bottom-bar-fade-h) + env(safe-area-inset-bottom, 0px));
    background: linear-gradient(
      to bottom,
      transparent,
      color-mix(in srgb, var(--bottom-bar-fade-bg) 85%, transparent) 55%,
      var(--bottom-bar-fade-bg)
    );
  }

  /* A floating capsule of frosted glass, a gap all round, above the home
     indicator. */
  .c-bottom-bar__bar {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--_count), 1fr);
    gap: 4px;
    box-sizing: border-box;
    width: min(calc(100vw - 48px), var(--bottom-bar-max-width));
    height: var(--bottom-bar-h);
    padding: 5px;
    pointer-events: auto;
    background: var(--bottom-bar-bg);
    border: var(--bottom-bar-border);
    border-radius: var(--radius-pill);
    box-shadow: var(--bottom-bar-shadow);
    backdrop-filter: var(--bottom-bar-blur);
  }

  .c-bottom-bar__item {
    --icon-size: var(--bottom-bar-icon);

    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: center;
    justify-content: center;
    min-width: 0;
    padding: 0;
    font: inherit;
    color: var(--bottom-bar-item-fg);
    text-decoration: none;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--radius-pill);
    transition:
      background-color 160ms var(--ease-out-soft),
      color 160ms var(--ease-out-soft);
  }

  .c-bottom-bar__icon {
    color: var(--bottom-bar-icon-fg);
    transition: color 160ms var(--ease-out-soft);
  }

  .c-bottom-bar__item:active {
    background: var(--bottom-bar-item-bg-press);
  }

  .c-bottom-bar__item:focus-visible {
    outline: none;
    box-shadow: var(--ring-in);
  }

  /* Where the reader is: a lit capsule inside the bar. */
  .c-bottom-bar__item--active {
    font-weight: var(--bottom-bar-item-weight-active);
    color: var(--bottom-bar-item-fg-active);
    background: var(--bottom-bar-item-bg-active);
  }

  .c-bottom-bar__item--active .c-bottom-bar__icon {
    color: var(--bottom-bar-icon-fg-active);
  }

  .c-bottom-bar__label {
    max-width: 100%;
    overflow: hidden;
    font-size: var(--d-text-meta);
    line-height: 1;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* On the icon's corner, so the row does not move when it comes and goes. */
  .c-bottom-bar__count {
    position: absolute;
    top: 5px;
    left: calc(50% + 4px);
    box-sizing: border-box;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    font-family: var(--font-mono);
    font-size: var(--fs-tiny);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 16px;
    text-align: center;
    border-radius: 8px;
  }

  .c-bottom-bar__count--primary {
    color: var(--bottom-bar-count-fg);
    background: var(--bottom-bar-count-bg);
  }

  .c-bottom-bar__count--warning {
    color: var(--bottom-bar-count-warning-fg);
    background: var(--bottom-bar-count-warning-bg);
  }

  .c-bottom-bar__sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    .c-bottom-bar__item--active {
      outline: 2px solid CanvasText;
      outline-offset: -2px;
    }
  }
</style>
