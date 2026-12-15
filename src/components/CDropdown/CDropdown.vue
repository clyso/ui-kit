<script setup lang="ts" generic="K extends Key">
  import {
    cloneVNode,
    computed,
    nextTick,
    onBeforeUnmount,
    ref,
    useAttrs,
    useId,
    useSlots,
    watch,
    type VNode,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type { Key } from '../../types/key';
  import { useCloseWhenBusy } from '../CLoading/busy';
  import { useFloatingPosition } from '../../composables/useFloatingPosition';
  import { useOverlayTarget } from '../../composables/useOverlayLayer';
  import { isOnToast } from '../../helpers/overlay';
  import { firstNode } from '../../helpers/slots';
  import type {
    DropdownItem,
    DropdownOption,
    DropdownPlacement,
  } from '../../types/dropdown';
  import OverlayLayer from '../CPopover/OverlayLayer';
  import DropdownRow from './DropdownRow.vue';
  import CText from '../CText/CText.vue';

  // Attributes (a class, a test id) go to the menu panel: the trigger is the
  // app's own element in the default slot.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to the menu's `<div>`, drawn while
  // it is open. The trigger is the default slot's own element.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<HTMLAttributes, 'onSelect'> & {
        /**
         * The entries of the menu: items, groups of items under a heading,
         * and dividers.
         */
        options: DropdownOption<K>[];

        /**
         * The key of the chosen item, for a dropdown that picks one option out
         * of several, such as a sort order or a preset. When it is set, the
         * items work as radio items and the chosen one shows a tick. Bind it
         * with `v-model`; `null` means that nothing is chosen. Leave it out for
         * a dropdown of plain commands.
         */
        modelValue?: K | null;

        /**
         * Whether the menu is open. Bind it with `v-model:show` when the app
         * needs to open or close the menu itself, for example from a store or
         * to keep it open while something else is open. If it is not bound,
         * the dropdown opens and closes on its own.
         */
        show?: boolean;

        /**
         * Where the menu opens. `bottom-start` and `bottom-end` open it below
         * the trigger, lined up with the trigger's left or right edge.
         * `top-start` and `top-end` open it above the trigger, which suits a
         * trigger near the bottom of the screen, such as a player's speed
         * button. If there is not enough room, the menu moves to the other
         * side or shifts sideways.
         */
        placement?: DropdownPlacement;

        /**
         * The width of the menu. `'trigger'` makes it as wide as the trigger.
         * A number sets the width in pixels; a string sets any CSS length. If
         * it is not set, the menu is at least 200 px wide and grows for long
         * labels.
         */
        width?: 'trigger' | number | string;

        /** The maximum height of the menu in pixels. Longer menus scroll. */
        maxHeight?: number;

        /**
         * The name a screen reader announces for the menu. If it is not set,
         * the trigger's text or label is used.
         */
        ariaLabel?: string;
      }
    >(),
    {
      modelValue: undefined,
      show: undefined,
      placement: 'bottom-start',
      width: undefined,
      maxHeight: undefined,
      ariaLabel: undefined,
    },
  );

  const emit = defineEmits<{
    /**
     * Fires when the user chooses an item, with its key and the item itself.
     * It does not fire for a disabled item.
     */
    select: [key: K, item: DropdownItem<K>];
    /** Updates `v-model` with the key of the chosen item. */
    'update:modelValue': [key: K];
    /** Updates `v-model:show` when the menu opens or closes. */
    'update:show': [show: boolean];
  }>();

  defineSlots<{
    /**
     * The trigger that opens the menu: one element, usually a button. The
     * dropdown adds the ARIA attributes and the keyboard handling to it.
     */
    default?: () => VNode[];
    /**
     * Custom content for each item, shown instead of its label and
     * description.
     */
    item?: (props: { option: DropdownItem<K>; checked: boolean }) => unknown;
    /**
     * Custom content shown in the icon's place for every item, such as a
     * `CAvatar` of a person.
     */
    icon?: (props: { option: DropdownItem<K> }) => unknown;
    /**
     * Content above the items, such as a heading with an action or a filter
     * field.
     */
    header?: (props: { close: () => void }) => unknown;
    /** Content below the items, such as a short note. */
    footer?: (props: { close: () => void }) => unknown;
  }>();

  const slots = useSlots();
  const overlayTarget = useOverlayTarget();
  const attrs = useAttrs();
  const triggerId = useId();
  const ownMenuId = useId();
  // The app's `id` on the menu, when it gives one, is the one the trigger
  // and the parts inside point at.
  const menuId = computed(() => (attrs.id as string | undefined) || ownMenuId);

  // ── Open state: the app's when `show` is bound, the dropdown's otherwise ──

  const ownShow = ref(false);
  const isOpen = computed(() => props.show ?? ownShow.value);

  function setOpen(value: boolean): void {
    ownShow.value = value;
    emit('update:show', value);
  }

  // ── Items ──

  const isRadio = computed(() => props.modelValue !== undefined);

  function isItem(option: DropdownOption<K>): option is DropdownItem<K> {
    return option.type === undefined || option.type === 'item';
  }

  /** Every item in reading order, groups opened up. */
  const items = computed(() =>
    props.options.flatMap((option) =>
      option.type === 'group'
        ? option.children
        : isItem(option)
          ? [option]
          : [],
    ),
  );

  const hasTicks = computed(
    () =>
      isRadio.value || items.value.some((item) => item.checked !== undefined),
  );

  function roleOf(item: DropdownItem<K>) {
    if (item.checked !== undefined) {
      return 'menuitemcheckbox' as const;
    }

    return isRadio.value ? ('menuitemradio' as const) : ('menuitem' as const);
  }

  function isChecked(item: DropdownItem<K>): boolean {
    return item.checked ?? (isRadio.value && props.modelValue === item.key);
  }

  // ── Elements ──

  const trigger = ref<HTMLElement | null>(null);
  const menu = ref<HTMLElement | null>(null);

  function setTrigger(value: unknown): void {
    if (value instanceof HTMLElement) {
      trigger.value = value;
    } else if (value && typeof value === 'object' && '$el' in value) {
      // A component drawn as a fragment (a tooltip round the button) has a
      // text anchor for `$el`: its element follows it.
      const el = (value as { $el: Node }).$el;

      trigger.value =
        el instanceof HTMLElement
          ? el
          : ((el as CharacterData | null)
              ?.nextElementSibling as HTMLElement | null);
    } else {
      trigger.value = null;
    }
  }

  /** The rows a key can reach: enabled items, in order. */
  function rows(): HTMLElement[] {
    // A row's `data-key` is text, whether the key is a string or a number.
    const enabled = new Set(
      items.value
        .filter((item) => !item.disabled)
        .map((item) => String(item.key)),
    );

    return [
      ...(menu.value?.querySelectorAll<HTMLElement>('[data-key]') ?? []),
    ].filter((row) => enabled.has(row.dataset.key ?? ''));
  }

  function focusRow(index: number): void {
    const list = rows();

    if (list.length === 0) {
      menu.value?.focus();

      return;
    }

    list[(index + list.length) % list.length]?.focus();
  }

  function currentIndex(): number {
    return rows().findIndex((row) => row === document.activeElement);
  }

  // ── Position ──

  const widthStyle = computed(() => {
    if (props.width === undefined || props.width === 'trigger') {
      return undefined;
    }

    return typeof props.width === 'number' || /^\d+$/.test(props.width)
      ? `${props.width}px`
      : props.width;
  });

  const { update: place } = useFloatingPosition(trigger, menu, isOpen, {
    placement: () => props.placement,
    matchWidth: () => props.width === 'trigger',
    maxHeight: () => props.maxHeight,
    hideDetached: true,
    // The menu holds the focus: scrolled out of sight with its trigger, it
    // closes rather than hangs at the window's edge.
    onDetached: () => close(false),
  });

  // ── Opening and closing ──

  // Where opening puts the focus, set by the trigger's click and keys;
  // left unset when the app opens it through `show` (below).
  let focusOnOpen: 'first' | 'last' | 'menu' | undefined;

  function open(focus: 'first' | 'last' | 'menu'): void {
    focusOnOpen = focus;
    setOpen(true);
  }

  /** Closes; `refocus` puts the focus back on the trigger. */
  function close(refocus = true): void {
    if (!isOpen.value) {
      return;
    }

    setOpen(false);

    if (refocus) {
      trigger.value?.focus();
    }
  }

  // The menu is teleported, so it does not turn inert with a busy block
  // round the trigger (CLoading, a refreshing table): it closes instead.
  useCloseWhenBusy(
    trigger,
    () => isOpen.value,
    () => close(menu.value?.contains(document.activeElement) ?? false),
  );

  function onDocumentPointer(event: PointerEvent): void {
    const target = event.target as Node;

    if (
      !menu.value?.contains(target) &&
      !trigger.value?.contains(target) &&
      !isOnToast(target)
    ) {
      close(false);
    }
  }

  watch(isOpen, async (opened) => {
    if (opened) {
      // Opened by the app (a table row's context menu): from the keys,
      // where the focus shows, it starts on the first item, as from its
      // trigger; from a pointer, the menu holds the focus, no item lit.
      const focus =
        focusOnOpen ??
        (document.activeElement?.matches(':focus-visible') ? 'first' : 'menu');

      focusOnOpen = undefined;
      document.addEventListener('pointerdown', onDocumentPointer, true);
      await nextTick();
      await place();
      menu.value?.setAttribute('data-placed', '');

      if (focus === 'first') {
        focusRow(0);
      } else if (focus === 'last') {
        focusRow(-1);
      } else {
        menu.value?.focus({ preventScroll: true });
      }
    } else {
      document.removeEventListener('pointerdown', onDocumentPointer, true);
    }
  });

  onBeforeUnmount(() =>
    document.removeEventListener('pointerdown', onDocumentPointer, true),
  );

  // ── Choosing ──

  function activate(
    item: DropdownItem<K>,
    event: Event,
    navigate?: (e?: Event) => unknown,
  ): void {
    if (item.disabled) {
      return;
    }

    emit('select', item.key, item);

    // A link opened in a new tab or window: the browser follows it from the
    // row, which must still be in the page when the click's default runs.
    if (item.to !== undefined && !navigate) {
      setTimeout(() => close(true));

      return;
    }

    // A toggle stays open, so several can be flipped in a row.
    if (item.checked !== undefined) {
      return;
    }

    if (isRadio.value) {
      emit('update:modelValue', item.key);
    }

    close(true);
    void navigate?.(event);
  }

  // ── Keys ──

  let typed = '';
  let typedTimer: ReturnType<typeof setTimeout> | undefined;

  /** Typing the first letters of an item jumps to it. */
  function typeahead(char: string): void {
    clearTimeout(typedTimer);
    typed += char.toLowerCase();
    typedTimer = setTimeout(() => (typed = ''), 500);

    const list = rows();
    const start = Math.max(0, currentIndex() + (typed.length === 1 ? 1 : 0));
    const ordered = [...list.slice(start), ...list.slice(0, start)];
    const label = (row: HTMLElement) =>
      items.value.find((item) => String(item.key) === row.dataset.key)?.label ??
      '';
    const startsWith = (text: string) =>
      ordered.find((row) => label(row).toLowerCase().startsWith(text));

    // Letters typed quickly spell a label; when they spell none, the last
    // letter alone starts over.
    const match = startsWith(typed) ?? startsWith((typed = char.toLowerCase()));

    match?.focus();
  }

  /** A field in the header, such as a filter: its caret keys stay its own. */
  function inHeaderField(target: EventTarget | null): boolean {
    return (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement) &&
      !target.closest('[data-key]')
    );
  }

  function onMenuKeydown(event: KeyboardEvent): void {
    if (
      ['Home', 'End', 'Tab'].includes(event.key) &&
      inHeaderField(event.target)
    ) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusRow(currentIndex() + 1);
        break;

      case 'ArrowUp':
        event.preventDefault();
        focusRow(currentIndex() < 0 ? -1 : currentIndex() - 1);
        break;

      case 'Home':
        event.preventDefault();
        focusRow(0);
        break;

      case 'End':
        event.preventDefault();
        focusRow(-1);
        break;

      case 'Enter':

      case ' ': {
        const row = document.activeElement as HTMLElement | null;

        if (row?.dataset.key && menu.value?.contains(row)) {
          event.preventDefault();
          row.click();
        }

        break;
      }

      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        close(true);
        break;

      // The menu may sit in a popover's panel, whose own Tab must not close it.
      case 'Tab':
        event.preventDefault();
        event.stopPropagation();
        close(true);
        break;

      default:
        if (
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey &&
          (event.target as HTMLElement).dataset.key !== undefined
        ) {
          typeahead(event.key);
        }
    }
  }

  // A row under the pointer takes the highlight, so the pointer and the
  // keys never point at two rows at once.
  function onPoint(row: HTMLElement): void {
    if (document.activeElement !== row) {
      row.focus({ preventScroll: true });
    }
  }

  function onMenuPointerLeave(): void {
    if (menu.value?.contains(document.activeElement)) {
      menu.value.focus({ preventScroll: true });
    }
  }

  // ── The trigger: the slot's own element, given the ARIA and the keys ──

  function onTriggerClick(event: MouseEvent): void {
    if (isOpen.value) {
      close(false);
    } else {
      // A click from the keyboard (Enter, Space) has no pointer: start on
      // the first item, as the keys expect.
      open(event.detail === 0 ? 'first' : 'menu');
    }
  }

  function onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      open(event.key === 'ArrowDown' ? 'first' : 'last');
    }
  }

  function triggerIdOf(): string {
    const own = firstNode(slots.default?.())?.props?.id as string | undefined;

    return own ?? triggerId;
  }

  const Trigger = () => {
    const node = firstNode(slots.default?.());

    if (!node) {
      return null;
    }

    return cloneVNode(
      node,
      {
        id: triggerIdOf(),
        'aria-haspopup': 'menu',
        'aria-expanded': String(isOpen.value),
        'aria-controls': isOpen.value ? menuId.value : undefined,
        onClick: onTriggerClick,
        onKeydown: onTriggerKeydown,
        ref: setTrigger,
      },
      true,
    );
  };
</script>

<template>
  <Trigger />

  <Teleport
    :to="overlayTarget"
    defer
  >
    <div
      v-if="isOpen"
      v-bind="$attrs"
      :id="menuId"
      ref="menu"
      class="c-dropdown"
      :class="{ 'c-dropdown--trigger-width': width === 'trigger' }"
      :style="{ width: widthStyle }"
      role="menu"
      :aria-labelledby="
        ($attrs['aria-labelledby'] as string | undefined) ??
        (ariaLabel ? undefined : triggerIdOf())
      "
      :aria-label="ariaLabel"
      tabindex="-1"
      @keydown="onMenuKeydown"
      @pointerleave="onMenuPointerLeave"
    >
      <!-- A tooltip on a row, a list in the header: drawn inside the menu, so
           a press on it is not a click outside. -->
      <OverlayLayer :id="menuId">
        <div
          v-if="$slots.header"
          class="c-dropdown__header"
          role="none"
        >
          <slot
            name="header"
            :close="close"
          ></slot>
        </div>

        <div
          class="c-dropdown__list"
          role="none"
        >
          <template
            v-for="(option, index) in options"
            :key="option.key ?? `divider-${index}`"
          >
            <div
              v-if="option.type === 'divider'"
              class="c-dropdown__sep"
              role="separator"
            ></div>

            <div
              v-else-if="option.type === 'group'"
              class="c-dropdown__group"
              role="group"
              :aria-labelledby="`${menuId}-${option.key}`"
            >
              <CText
                :id="`${menuId}-${option.key}`"
                class="c-dropdown__head"
                role="presentation"
                tag="div"
                eyebrow
              >
                {{ option.label }}
              </CText>

              <DropdownRow
                v-for="child in option.children"
                :key="child.key"
                :item="child"
                :role="roleOf(child)"
                :checked="isChecked(child)"
                :tick-column="hasTicks"
                @activate="activate"
                @point="onPoint"
              >
                <template
                  v-if="$slots.icon"
                  #icon
                >
                  <slot
                    name="icon"
                    :option="child"
                  ></slot>
                </template>
                <slot
                  name="item"
                  :option="child"
                  :checked="isChecked(child)"
                >
                  <span class="c-dropdown__label">{{ child.label }}</span>
                  <span
                    v-if="child.description"
                    class="c-dropdown__desc"
                    >{{ child.description }}</span
                  >
                </slot>
              </DropdownRow>
            </div>

            <DropdownRow
              v-else
              :item="option"
              :role="roleOf(option)"
              :checked="isChecked(option)"
              :tick-column="hasTicks"
              @activate="activate"
              @point="onPoint"
            >
              <template
                v-if="$slots.icon"
                #icon
              >
                <slot
                  name="icon"
                  :option="option"
                ></slot>
              </template>
              <slot
                name="item"
                :option="option"
                :checked="isChecked(option)"
              >
                <span class="c-dropdown__label">{{ option.label }}</span>
                <span
                  v-if="option.description"
                  class="c-dropdown__desc"
                  >{{ option.description }}</span
                >
              </slot>
            </DropdownRow>
          </template>
        </div>

        <div
          v-if="$slots.footer"
          class="c-dropdown__footer"
          role="none"
        >
          <slot
            name="footer"
            :close="close"
          ></slot>
        </div>
      </OverlayLayer>
    </div>
  </Teleport>
</template>

<style scoped>
  .c-dropdown {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--dropdown-z);
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    min-width: var(--dropdown-min-width);
    max-width: calc(100vw - 2 * var(--dropdown-edge));
    padding: var(--dropdown-pad);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.35;
    background: var(--dropdown-bg);
    border: var(--dropdown-border);
    border-radius: var(--dropdown-radius);
    box-shadow: var(--dropdown-shadow);
    outline: none;
  }

  /* Until the first position is computed it would flash at the corner.
     Transparent, not hidden: the focus goes in at that moment, and
     focus() skips a hidden element. */
  .c-dropdown:not([data-placed]) {
    opacity: 0;
  }

  .c-dropdown--trigger-width {
    min-width: 0;
  }

  .c-dropdown__list {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  /* In line with the rows' text, past their cursor rule. */
  .c-dropdown__header,
  .c-dropdown__footer {
    flex: none;
    padding: var(--space-2) var(--d-cell-px) var(--space-2)
      calc(var(--d-cell-px) + var(--bw-base));
  }

  .c-dropdown__header {
    border-bottom: var(--bw-hair) solid var(--dropdown-sep);
  }

  .c-dropdown__footer {
    font-size: var(--d-text-sm);
    color: var(--dropdown-meta-fg);
    border-top: var(--bw-hair) solid var(--dropdown-sep);
  }

  .c-dropdown__sep {
    height: var(--bw-hair);
    margin: var(--space-1) 0;
    background: var(--dropdown-sep);
  }

  /* A group after rows or another group stands apart; after a divider the
     line already parts them. */
  .c-dropdown-row + .c-dropdown__group,
  .c-dropdown__group + .c-dropdown__group {
    margin-top: var(--dropdown-group-gap);
  }

  /* In line with the rows' text, which stands past their cursor rule. */
  /* A CText eyebrow in the theme's colour. */
  .c-dropdown__head {
    --text-eyebrow-fg: var(--dropdown-meta-fg);

    padding: var(--space-2) var(--d-cell-px) var(--dropdown-head-gap)
      calc(var(--d-cell-px) + var(--bw-base));
  }

  .c-dropdown__label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .c-dropdown__desc {
    font-size: var(--d-text-sm);
    color: var(--dropdown-meta-fg);
  }
</style>
