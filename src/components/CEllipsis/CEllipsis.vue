<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    onUpdated,
    ref,
    Comment,
    Fragment,
    Text,
    useSlots,
    warn,
    watch,
  } from 'vue';
  import type { HTMLAttributes, VNode, VNodeArrayChildren } from 'vue';
  import { insideControl } from '../../helpers/control';
  import type { PopoverPlacement } from '../../types/popover';
  import CTooltip from '../CTooltip/CTooltip.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<span>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * How many lines the text may take before it is cut. With one line (the
     * default), the text is cut at the end of that line; with more, it is
     * cut at the end of the last line.
     */
    lineClamp?: number;

    /** Where the tooltip with the full text appears. Takes the same values as `CTooltip`'s `placement`. */
    placement?: PopoverPlacement;

    /**
     * How many characters at the end always stay visible. The text is then
     * cut in the middle, as in `replication-eu-cen…osd.14.log`, so the
     * reader sees both how a name starts and how it ends. It works only for
     * one line of plain text: with `lineClamp` above one, or with markup in
     * the text, it is ignored.
     */
    tail?: number;
  }

  const props = withDefaults(defineProps<Props>(), {
    lineClamp: 1,
    placement: 'top',
    tail: 0,
  });

  defineSlots<{
    /**
     * The text, plain or with inline markup. When the text is cut, the
     * tooltip shows all of it as plain text.
     */
    default?: () => unknown;
  }>();

  const clamp = computed(() => Math.max(1, Math.floor(props.lineClamp) || 1));

  const slots = useSlots();

  // The slot's text when it is plain text alone; null when it holds markup.
  function plainOf(children: VNodeArrayChildren | undefined): string | null {
    let out = '';

    for (const child of children ?? []) {
      if (child === null || child === undefined || typeof child === 'boolean') {
        continue;
      }

      if (typeof child === 'string' || typeof child === 'number') {
        out += String(child);
      } else if (Array.isArray(child)) {
        const inner = plainOf(child);

        if (inner === null) {
          return null;
        }

        out += inner;
      } else {
        const node = child as VNode;

        if (node.type === Text) {
          out += String(node.children ?? '');
        } else if (node.type === Fragment) {
          const inner = plainOf(node.children as VNodeArrayChildren);

          if (inner === null) {
            return null;
          }

          out += inner;
        } else if (node.type !== Comment) {
          return null;
        }
      }
    }

    return out;
  }

  // The text in two: the head that is cut, and the tail that stays.
  const parts = computed(() => {
    const keep = Math.max(0, Math.floor(props.tail) || 0);

    if (!keep || clamp.value > 1) {
      return null;
    }

    const plain = plainOf(slots.default?.());

    if (plain === null) {
      return null;
    }

    const whole = plain.replace(/\s+/g, ' ').trim();

    if (whole.length <= keep) {
      return null;
    }

    return { head: whole.slice(0, -keep), tail: whole.slice(-keep) };
  });

  let warnedTail = false;

  watch(
    () => [props.tail, clamp.value, parts.value === null],
    () => {
      if (warnedTail || !props.tail || parts.value) {
        return;
      }

      if (clamp.value > 1) {
        warnedTail = true;
        warn(
          'CEllipsis: `tail` cuts one line only; it is ignored with `lineClamp`.',
        );
      } else if (plainOf(slots.default?.()) === null) {
        warnedTail = true;
        warn('CEllipsis: `tail` needs plain text; the text has markup.');
      }
    },
    { immediate: true },
  );

  const text = ref<HTMLElement | null>(null);
  const head = ref<HTMLElement | null>(null);

  // The head and the tail are two boxes side by side, so a browser copies
  // a line break between them: the text is one line, so none is kept.
  function onCopy(event: ClipboardEvent): void {
    const selected = window.getSelection()?.toString() ?? '';

    if (!parts.value || !event.clipboardData || !selected.includes('\n')) {
      return;
    }

    event.clipboardData.setData('text/plain', selected.replace(/\n/g, ''));
    event.preventDefault();
  }
  const cut = ref(false);
  const full = ref('');
  const inControl = ref(false);

  // Cut when the text needs more room than it has: wider than its line, or
  // taller than its lines.
  function measure(): void {
    const element = text.value;

    if (!element) {
      return;
    }

    // Cut in the middle, the head is what overflows.
    const box = parts.value && head.value ? head.value : element;

    cut.value =
      clamp.value === 1
        ? box.scrollWidth > box.clientWidth
        : box.scrollHeight > box.clientHeight;
    full.value = cut.value ? (element.textContent ?? '').trim() : '';
  }

  // Measured again when its box changes (a column dragged, the window
  // resized, a font arriving) and when the text changes at the same width:
  // the slot is drawn in the tooltip's trigger, so no update of this
  // component says so.
  let resizes: ResizeObserver | undefined;
  let mutations: MutationObserver | undefined;

  onMounted(() => {
    inControl.value = insideControl(text.value);
    measure();

    if (!text.value) {
      return;
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizes = new ResizeObserver(() => measure());
      resizes.observe(text.value);
    }

    if (typeof MutationObserver !== 'undefined') {
      mutations = new MutationObserver(() => measure());
      mutations.observe(text.value, {
        characterData: true,
        childList: true,
        subtree: true,
      });
    }
  });

  onUpdated(measure);
  watch([clamp, parts], () => nextTick(measure));
  onBeforeUnmount(() => {
    resizes?.disconnect();
    mutations?.disconnect();
  });
</script>

<template>
  <span
    class="c-ellipsis"
    :class="{ 'c-ellipsis--lines': clamp > 1, 'c-ellipsis--tail': parts }"
    :style="clamp > 1 ? { '--_lines': clamp } : undefined"
  >
    <CTooltip
      :content="full"
      :placement="placement"
      :disabled="!cut"
      :keyboard="!inControl"
    >
      <span
        ref="text"
        class="c-ellipsis__text"
        @copy="onCopy"
        ><template v-if="parts"
          ><span
            ref="head"
            class="c-ellipsis__head"
            >{{ parts.head }}</span
          ><span class="c-ellipsis__tail">{{ parts.tail }}</span></template
        ><slot v-else></slot
      ></span>
    </CTooltip>
  </span>
</template>

<style scoped>
  /* The box takes the width it is given and never pushes its row wider. */
  .c-ellipsis {
    display: block;
    min-width: 0;
    max-width: 100%;
  }

  .c-ellipsis__text {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Cut in the middle: the head gives way, the tail keeps its room. Both
     keep their spaces, so the words meet as written. */
  .c-ellipsis--tail .c-ellipsis__text {
    display: flex;
  }

  .c-ellipsis__head {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: pre;
  }

  /* Narrower than its tail, the box cuts the tail too. */
  .c-ellipsis__tail {
    flex: none;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: pre;
  }

  .c-ellipsis--lines > .c-ellipsis__text {
    /* stylelint-disable-next-line value-no-vendor-prefix */
    display: -webkit-box;
    overflow-wrap: anywhere;
    white-space: normal;
    -webkit-line-clamp: var(--_lines);
    -webkit-box-orient: vertical;
  }
</style>
