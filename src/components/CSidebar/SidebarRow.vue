<script setup lang="ts">
  import { computed, resolveComponent, warn } from 'vue';
  import type { FunctionalComponent } from 'vue';
  import { useRouteMatch } from '../../composables/useRouteMatch';
  import { useLocaleCode } from '../../i18n/useLocale';
  import type { SidebarItem } from '../../types/sidebar';
  import CIcon from '../CIcon/CIcon.vue';

  const props = defineProps<{
    item: SidebarItem;
    /**
     * `true` while the menu is narrowed to icons: the label then shows as a
     * tooltip.
     */
    folded: boolean;
  }>();

  const emit = defineEmits<{ select: [item: SidebarItem] }>();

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
    if (props.item.to === undefined) {
      return null;
    }

    const resolved = resolveComponent('RouterLink');

    if (typeof resolved !== 'string') {
      return resolved;
    }

    warn(
      `CSidebar: item "${props.item.key}" has \`to\` but vue-router is not installed; drawn as a plain link.`,
    );

    return PlainLink;
  });

  const showsCount = computed(() => {
    const { count, countStyle } = props.item;

    return count !== undefined && !(countStyle === 'chip' && count === 0);
  });

  // Folded to the rail the count fades with the name; a chip, which counts
  // what waits for you, leaves a dot on the icon's corner. The count itself
  // stays in the row's name.
  const showsDot = computed(
    () => showsCount.value && props.item.countStyle === 'chip',
  );

  const matches = useRouteMatch();

  // Counts are written in the app's language, or the browser's while it
  // set none.
  const localeCode = useLocaleCode();

  function isActive(targetPath: string): boolean {
    return props.item.active ?? matches(targetPath, props.item.match);
  }
</script>

<template>
  <span
    v-if="item.disabled"
    class="c-sidebar-row c-sidebar-row--disabled"
    aria-disabled="true"
    :title="folded ? item.label : undefined"
  >
    <slot name="start">
      <CIcon
        v-if="item.icon"
        class="c-sidebar-row__icon"
        :name="item.icon"
      />
    </slot>
    <span class="c-sidebar-row__label"
      ><slot name="label">{{ item.label }}</slot></span
    >
    <slot name="end"></slot>
  </span>

  <component
    :is="routerLink"
    v-else-if="routerLink"
    v-slot="{ href, navigate, route }"
    :to="item.to"
    custom
  >
    <a
      class="c-sidebar-row"
      :class="{
        'c-sidebar-row--active': isActive(route.path),
      }"
      :href="href"
      :aria-current="isActive(route.path) ? 'page' : undefined"
      :title="folded ? item.label : undefined"
      @click="
        navigate($event);
        emit('select', item);
      "
    >
      <slot name="start">
        <CIcon
          v-if="item.icon"
          class="c-sidebar-row__icon"
          :name="item.icon"
        />
      </slot>
      <span
        v-if="showsDot"
        class="c-sidebar-row__dot"
        :class="{ 'c-sidebar-row__dot--on': folded }"
        aria-hidden="true"
      ></span>
      <span class="c-sidebar-row__label"
        ><slot name="label">{{ item.label }}</slot></span
      >
      <slot name="end">
        <span
          v-if="showsCount"
          class="c-sidebar-row__count"
          :class="{ 'c-sidebar-row__count--chip': item.countStyle === 'chip' }"
          >{{ item.count?.toLocaleString(localeCode) }}</span
        >
      </slot>
    </a>
  </component>

  <component
    :is="item.href ? 'a' : 'button'"
    v-else
    class="c-sidebar-row"
    :class="{ 'c-sidebar-row--active': item.active }"
    :href="item.href"
    :type="item.href ? undefined : 'button'"
    :target="item.href && item.external ? '_blank' : undefined"
    :rel="item.href && item.external ? 'noopener noreferrer' : undefined"
    :aria-current="item.active ? 'page' : undefined"
    :title="folded ? item.label : undefined"
    @click="emit('select', item)"
  >
    <slot name="start">
      <CIcon
        v-if="item.icon"
        class="c-sidebar-row__icon"
        :name="item.icon"
      />
    </slot>
    <span
      v-if="showsDot"
      class="c-sidebar-row__dot"
      :class="{ 'c-sidebar-row__dot--on': folded }"
      aria-hidden="true"
    ></span>
    <span class="c-sidebar-row__label"
      ><slot name="label">{{ item.label }}</slot></span
    >
    <slot name="end">
      <span
        v-if="showsCount"
        class="c-sidebar-row__count"
        :class="{ 'c-sidebar-row__count--chip': item.countStyle === 'chip' }"
        >{{ item.count?.toLocaleString(localeCode) }}</span
      >
    </slot>
  </component>
</template>

<style scoped>
  .c-sidebar-row {
    --icon-size: var(--sidebar-icon);

    position: relative;
    display: flex;
    box-sizing: border-box;
    gap: var(--space-3);
    align-items: center;
    width: 100%;
    height: var(--sidebar-item-h);
    padding: 0 var(--sidebar-item-pad);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    font-weight: 400;
    color: var(--sidebar-item-fg);
    text-align: left;
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    background: transparent;
    border: none;
    border-radius: var(--radius-sm);
    transition:
      background-color 120ms var(--ease-out-soft),
      color 120ms var(--ease-out-soft);
  }

  .c-sidebar-row__icon {
    color: var(--sidebar-icon-fg);
    transition: color 120ms var(--ease-out-soft);
  }

  .c-sidebar-row__label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .c-sidebar-row__count {
    flex: none;
    min-width: var(--sidebar-count-min-w);
    font-size: var(--d-text-sm);
    font-variant-numeric: tabular-nums;
    line-height: 1.5;
    color: var(--sidebar-count-fg);
    text-align: center;
  }

  /* Same box as a plain count, so the numbers line up down the menu. */
  .c-sidebar-row__count--chip {
    min-width: var(--sidebar-chip-min-w);
    padding: var(--sidebar-chip-pad);
    color: var(--sidebar-chip-fg);
    background: var(--sidebar-chip-bg);
    border-radius: var(--sidebar-chip-radius);
    box-shadow: var(--sidebar-chip-ring);
  }

  /* On the icon's corner, so nothing moves when it comes and goes. */
  .c-sidebar-row__dot {
    position: absolute;
    top: calc(50% - var(--sidebar-icon) / 2 - var(--sidebar-dot-raise));
    left: calc(
      var(--sidebar-item-pad) + var(--sidebar-icon) - var(--sidebar-dot-overlap)
    );
    width: var(--sidebar-dot-size);
    height: var(--sidebar-dot-size);
    pointer-events: none;
    background: var(--sidebar-rail-dot-bg);
    border-radius: 50%;
    box-shadow: var(--sidebar-rail-dot-ring);
    opacity: 0;
    transition: opacity var(--sidebar-motion);
  }

  .c-sidebar-row__dot--on {
    opacity: 1;
  }

  /* Not there yet: dimmed, and nothing reacts to the pointer. */
  .c-sidebar-row--disabled,
  .c-sidebar-row--disabled:hover {
    color: var(--sidebar-item-fg-disabled);
    cursor: default;
    background: transparent;
    outline: none;
    opacity: var(--sidebar-item-disabled-opacity, 1);
  }

  .c-sidebar-row--disabled .c-sidebar-row__icon,
  .c-sidebar-row--disabled:hover .c-sidebar-row__icon {
    color: inherit;
  }

  .c-sidebar-row:not(.c-sidebar-row--disabled):hover {
    color: var(--sidebar-item-fg-hover);
    background: var(--sidebar-item-bg-hover);
    outline: var(--sidebar-item-outline-hover, none);
    outline-offset: calc(-1 * var(--bw-base));
  }

  .c-sidebar-row:not(.c-sidebar-row--disabled):hover .c-sidebar-row__icon {
    color: var(--sidebar-item-fg-hover);
  }

  .c-sidebar-row:not(.c-sidebar-row--disabled):active {
    color: var(--sidebar-item-fg-press, var(--sidebar-item-fg-hover));
    background: var(--sidebar-item-bg-press);
    outline: none;
  }

  .c-sidebar-row:not(.c-sidebar-row--disabled):active .c-sidebar-row__icon {
    color: var(--sidebar-item-fg-press, var(--sidebar-item-fg-hover));
  }

  .c-sidebar-row:focus-visible {
    outline: none;
    box-shadow: var(--ring-in);
  }

  /* The current page. Hover and press still answer over it, as an overlay. */
  .c-sidebar-row--active,
  .c-sidebar-row--active:hover {
    font-weight: var(--sidebar-item-weight-active);
    color: var(--sidebar-item-fg-active);
    background: var(--sidebar-item-bg-active);
  }

  .c-sidebar-row--active:hover {
    background-image: linear-gradient(
      var(--sidebar-item-bg-hover),
      var(--sidebar-item-bg-hover)
    );
  }

  .c-sidebar-row--active .c-sidebar-row__icon,
  .c-sidebar-row--active:hover .c-sidebar-row__icon {
    color: var(--sidebar-icon-fg-active);
  }

  .c-sidebar-row--active .c-sidebar-row__count {
    color: inherit;
  }

  @media (forced-colors: active) {
    .c-sidebar-row__dot {
      background: CanvasText;
    }

    .c-sidebar-row:focus-visible {
      outline: var(--focus-ring-width) solid Highlight;
      outline-offset: calc(-1 * var(--focus-ring-width));
    }

    .c-sidebar-row--active {
      outline: var(--bw-base) solid CanvasText;
      outline-offset: calc(-1 * var(--bw-base));
    }
  }
</style>
