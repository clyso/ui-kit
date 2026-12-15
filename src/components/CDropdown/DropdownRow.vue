<script setup lang="ts" generic="K extends Key">
  import { computed, resolveComponent, warn } from 'vue';
  import type { FunctionalComponent } from 'vue';
  import type { DropdownItem } from '../../types/dropdown';
  import type { Key } from '../../types/key';
  import CIcon from '../CIcon/CIcon.vue';
  import CKbd from '../CKbd/CKbd.vue';

  const props = defineProps<{
    item: DropdownItem<K>;
    /** `menuitemradio` in a dropdown with a value, `menuitemcheckbox` for a toggle. */
    role: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox';
    checked: boolean;
    /** A column for the tick at the row's end, kept for every row so the ends line up. */
    tickColumn: boolean;
  }>();

  const emit = defineEmits<{
    activate: [
      item: DropdownItem<K>,
      event: Event,
      navigate?: (e?: Event) => unknown,
    ];
    point: [element: HTMLElement];
  }>();

  defineSlots<{
    default?: () => unknown;
    /** In place of the item's icon: a picture of its own, an avatar. */
    icon?: () => unknown;
  }>();

  // Takes RouterLink's place when no router is installed: the same slot,
  // with the address as it is given and the browser to follow it.
  const PlainLink: FunctionalComponent<{ to: unknown }> = (
    linkProps,
    { slots },
  ) => {
    const href = typeof linkProps.to === 'string' ? linkProps.to : undefined;

    return slots.default?.({
      href,
      navigate: (event?: Event) => {
        event?.preventDefault();

        if (href !== undefined) {
          window.location.assign(href);
        }
      },
    });
  };

  PlainLink.props = ['to', 'custom'];

  const routerLink = computed(() => {
    if (props.item.to === undefined || props.item.disabled) {
      return null;
    }

    const resolved = resolveComponent('RouterLink');

    if (typeof resolved !== 'string') {
      return resolved;
    }

    warn(
      `CDropdown: item "${props.item.key}" has \`to\` but vue-router is not installed; drawn as a plain link.`,
    );

    return PlainLink;
  });

  const ariaChecked = computed(() =>
    props.role === 'menuitem' ? undefined : props.checked,
  );

  function opensElsewhere(event: MouseEvent): boolean {
    return (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    );
  }

  function onLinkClick(
    event: MouseEvent,
    navigate: (e?: Event) => unknown,
  ): void {
    if (opensElsewhere(event)) {
      emit('activate', props.item, event);
    } else {
      emit('activate', props.item, event, navigate);
    }
  }

  function onLinkAuxClick(event: MouseEvent): void {
    if (event.button === 1) {
      emit('activate', props.item, event);
    }
  }

  function onPointerMove(event: PointerEvent): void {
    if (!props.item.disabled) {
      emit('point', event.currentTarget as HTMLElement);
    }
  }
</script>

<template>
  <component
    :is="routerLink"
    v-if="routerLink"
    v-slot="{ href, navigate }"
    :to="item.to"
    custom
  >
    <a
      class="c-dropdown-row"
      :class="{
        'c-dropdown-row--danger': item.danger,
        'c-dropdown-row--checked': checked,
      }"
      :href="href"
      :role="role"
      :aria-checked="ariaChecked"
      tabindex="-1"
      :data-key="item.key"
      @click="onLinkClick($event, navigate)"
      @auxclick="onLinkAuxClick"
      @pointermove="onPointerMove"
    >
      <span
        v-if="$slots.icon"
        class="c-dropdown-row__icon"
        ><slot name="icon"></slot
      ></span>
      <CIcon
        v-else-if="item.icon"
        class="c-dropdown-row__icon"
        :name="item.icon"
      />
      <span class="c-dropdown-row__body"><slot></slot></span>
      <CKbd
        v-if="item.shortcut"
        class="c-dropdown-row__kbd"
        plain
        :keys="item.shortcut"
      />
      <span
        v-if="tickColumn"
        class="c-dropdown-row__tick"
        aria-hidden="true"
        ><CIcon
          v-if="checked"
          name="check"
      /></span>
    </a>
  </component>

  <div
    v-else
    class="c-dropdown-row"
    :class="{
      'c-dropdown-row--danger': item.danger,
      'c-dropdown-row--checked': checked,
      'c-dropdown-row--disabled': item.disabled,
    }"
    :role="role"
    :aria-checked="ariaChecked"
    :aria-disabled="item.disabled || undefined"
    tabindex="-1"
    :data-key="item.key"
    @click="emit('activate', item, $event)"
    @pointermove="onPointerMove"
  >
    <span
      v-if="$slots.icon"
      class="c-dropdown-row__icon"
      ><slot name="icon"></slot
    ></span>
    <CIcon
      v-else-if="item.icon"
      class="c-dropdown-row__icon"
      :name="item.icon"
    />
    <span class="c-dropdown-row__body"><slot></slot></span>
    <CKbd
      v-if="item.shortcut"
      class="c-dropdown-row__kbd"
      plain
      :keys="item.shortcut"
    />
    <span
      v-if="tickColumn"
      class="c-dropdown-row__tick"
      aria-hidden="true"
      ><CIcon
        v-if="checked"
        name="check"
    /></span>
  </div>
</template>

<style scoped>
  .c-dropdown-row {
    --icon-size: var(--dropdown-icon);
    --icon-stroke: var(--dropdown-icon-stroke);

    display: flex;
    box-sizing: border-box;
    gap: var(--dropdown-item-gap);
    align-items: center;
    min-height: var(--dropdown-item-h);
    padding: var(--d-cell-py) var(--d-cell-px);
    color: var(--dropdown-item-fg);
    text-decoration: none;
    cursor: pointer;
    user-select: none;
    outline: none;
    /* Room for the keyboard's cursor rule, as a select's row. */
    border-left: var(--bw-base) solid transparent;
  }

  .c-dropdown-row:hover {
    color: var(--dropdown-item-fg-hover);
    background: var(--dropdown-item-bg-hover);
    outline: var(--dropdown-item-outline-hover, none);
    outline-offset: calc(-1 * var(--bw-base));
  }

  .c-dropdown-row:active {
    color: var(--dropdown-item-fg-press, var(--dropdown-item-fg-hover));
    background: var(--dropdown-item-bg-press);
    outline: none;
  }

  /* The keyboard's cursor, drawn as a select's and the palette's: the lit
     row and a rule in the accent at its left. */
  .c-dropdown-row:focus-visible {
    color: var(--select-option-fg-active);
    background: var(--select-option-bg-active);
    border-left-color: var(--select-option-rule-active);
  }

  .c-dropdown-row--danger {
    color: var(--dropdown-danger-fg);
  }

  .c-dropdown-row--disabled,
  .c-dropdown-row--disabled:hover,
  .c-dropdown-row--disabled:active {
    color: var(--dropdown-disabled-fg);
    text-decoration: var(--dropdown-disabled-decoration, none);
    cursor: not-allowed;
    background: none;
    outline: none;
    opacity: var(--dropdown-disabled-opacity, 1);
  }

  /* The tick in the colour of a select's and the palette's tick. */
  .c-dropdown-row__tick {
    --icon-size: var(--dropdown-icon);

    color: var(--select-option-fg-selected);
    display: inline-flex;
    flex: none;
    margin-left: auto;
    width: var(--dropdown-icon);
  }

  .c-dropdown-row--disabled .c-dropdown-row__tick {
    color: inherit;
  }

  .c-dropdown-row__icon {
    flex: none;
  }

  /* The picked item, as a select's and the palette's: its text and icon
     in the accent, the text bold, beside the tick. One that cannot be
     changed keeps the disabled look, tick and all. */
  .c-dropdown-row--checked:not(.c-dropdown-row--disabled),
  .c-dropdown-row--checked:not(.c-dropdown-row--disabled):hover {
    font-weight: 600;
    color: var(--select-option-fg-selected);
  }

  .c-dropdown-row__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--dropdown-item-line-gap);
    min-width: 0;
  }

  /* A CKbd drawn as text, in the row's meta type. */
  .c-dropdown-row .c-dropdown-row__kbd {
    flex: none;
    margin-left: auto;
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    color: var(--dropdown-meta-fg);
  }

  @media (forced-colors: active) {
    .c-dropdown-row:focus-visible {
      outline: var(--focus-ring-width) solid Highlight;
      outline-offset: calc(-1 * var(--focus-ring-width));
    }
  }
</style>
