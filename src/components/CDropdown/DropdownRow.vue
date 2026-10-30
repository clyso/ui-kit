<script setup lang="ts">
  import { computed, resolveComponent } from 'vue';
  import type { DropdownItem } from '../../types/dropdown';
  import CIcon from '../CIcon/CIcon.vue';

  const props = defineProps<{
    item: DropdownItem;
    /** `menuitemradio` in a dropdown with a value, `menuitemcheckbox` for a toggle. */
    role: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox';
    checked: boolean;
    /** A column for the tick, kept for every row so the labels line up. */
    tickColumn: boolean;
  }>();

  const emit = defineEmits<{
    activate: [
      item: DropdownItem,
      event: Event,
      navigate?: (e?: Event) => unknown,
    ];
    point: [element: HTMLElement];
  }>();

  defineSlots<{ default?: () => unknown }>();

  const routerLink = computed(() =>
    props.item.to !== undefined && !props.item.disabled
      ? resolveComponent('RouterLink')
      : null,
  );

  const ariaChecked = computed(() =>
    props.role === 'menuitem' ? undefined : props.checked,
  );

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
      :class="{ 'c-dropdown-row--danger': item.danger }"
      :href="href"
      :role="role"
      :aria-checked="ariaChecked"
      tabindex="-1"
      :data-key="item.key"
      @click.prevent="emit('activate', item, $event, navigate)"
      @pointermove="onPointerMove"
    >
      <span
        v-if="tickColumn"
        class="c-dropdown-row__tick"
        aria-hidden="true"
        ><CIcon
          v-if="checked"
          name="check"
      /></span>
      <CIcon
        v-if="item.icon"
        class="c-dropdown-row__icon"
        :name="item.icon"
      />
      <span class="c-dropdown-row__body"><slot></slot></span>
      <kbd
        v-if="item.shortcut"
        class="c-dropdown-row__kbd"
        >{{ item.shortcut }}</kbd
      >
    </a>
  </component>

  <div
    v-else
    class="c-dropdown-row"
    :class="{
      'c-dropdown-row--danger': item.danger,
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
      v-if="tickColumn"
      class="c-dropdown-row__tick"
      aria-hidden="true"
      ><CIcon
        v-if="checked"
        name="check"
    /></span>
    <CIcon
      v-if="item.icon"
      class="c-dropdown-row__icon"
      :name="item.icon"
    />
    <span class="c-dropdown-row__body"><slot></slot></span>
    <kbd
      v-if="item.shortcut"
      class="c-dropdown-row__kbd"
      >{{ item.shortcut }}</kbd
    >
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
  }

  .c-dropdown-row:hover {
    color: var(--dropdown-item-fg-hover);
    background: var(--dropdown-item-bg-hover);
    outline: var(--dropdown-item-outline-hover, none);
    outline-offset: -2px;
  }

  .c-dropdown-row:active {
    color: var(--dropdown-item-fg-press, var(--dropdown-item-fg-hover));
    background: var(--dropdown-item-bg-press);
    outline: none;
  }

  /* The keyboard's highlight: the focused row. */
  .c-dropdown-row:focus-visible {
    box-shadow: var(--ring-in);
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

  .c-dropdown-row__tick {
    --icon-size: var(--dropdown-icon);

    display: inline-flex;
    flex: none;
    width: var(--dropdown-icon);
  }

  .c-dropdown-row__icon {
    flex: none;
  }

  .c-dropdown-row__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .c-dropdown-row__kbd {
    flex: none;
    margin-left: auto;
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    color: var(--dropdown-meta-fg);
  }

  @media (forced-colors: active) {
    .c-dropdown-row:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
</style>
