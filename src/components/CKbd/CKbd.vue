<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import {
    detectPlatform,
    parseShortcut,
    type KeyPlatform,
  } from '../../helpers/keys';

  // Native attributes (`HTMLAttributes`) go to its root `<kbd>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The shortcut: keys pressed together joined by `+`, steps one after
     * the other by a space. `mod` is ⌘ on a Mac and Ctrl elsewhere:
     * `mod+k`, `shift+enter`, `esc`, `g d`. Left out, the default slot is
     * drawn as one key.
     */
    keys?: string;

    /**
     * Whose keyboard to draw. `auto` asks the browser; set it to show a
     * Mac's keys on every machine, as in docs.
     */
    platform?: 'auto' | 'mac' | 'other';

    /**
     * Text, not plates: the keys in the surrounding text's colour and
     * weight, for a menu row or a footer of hints that would be noisy with
     * frames.
     */
    plain?: boolean;

    /**
     * What a screen reader says instead of the key names ("Command K").
     * Left out, the names are read.
     */
    ariaLabel?: string;

    /** The word between the steps of a sequence (`g d`), seen and read. */
    thenText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    keys: undefined,
    platform: 'auto',
    plain: false,
    ariaLabel: undefined,
    thenText: 'then',
  });

  defineSlots<{
    /** One key of your own text (`Fn`, `↑ ↓`) where `keys` is left out. */
    default?: () => unknown;
  }>();

  // Read after mounting: a server has no keyboard, and the first render
  // must match what it sent.
  const detected = ref<KeyPlatform>('other');

  onMounted(() => {
    detected.value = detectPlatform();
  });

  const platform = computed<KeyPlatform>(() =>
    props.platform === 'auto' ? detected.value : props.platform,
  );

  const steps = computed(() =>
    props.keys ? parseShortcut(props.keys, platform.value) : [],
  );

  // ⌘ ⇧ ↵ ↑: a mono face draws them small, or not at all.
  function isSymbol(glyph: string): boolean {
    return glyph.length === 1 && !/[\p{L}\p{N}]/u.test(glyph);
  }

  const spoken = computed(
    () =>
      props.ariaLabel ??
      steps.value
        .map((step) => step.map((key) => key.name).join(' '))
        .join(`, ${props.thenText} `),
  );
</script>

<template>
  <kbd
    class="c-kbd"
    :class="{ 'c-kbd--plain': plain }"
  >
    <template v-if="steps.length">
      <span
        class="c-kbd__keys"
        aria-hidden="true"
      >
        <template
          v-for="(step, s) in steps"
          :key="s"
        >
          <span
            v-if="s > 0"
            class="c-kbd__then"
            >{{ thenText }}</span
          >
          <kbd
            v-for="(key, k) in step"
            :key="k"
            class="c-kbd__key"
            ><span :class="{ 'c-kbd__symbol': isSymbol(key.glyph) }">{{
              key.glyph
            }}</span></kbd
          >
        </template>
      </span>
      <span class="c-kbd__spoken c-visually-hidden">{{ spoken }}</span>
    </template>
    <template v-else>
      <!-- A kbd has no role to carry a name: the label is read from a
           hidden span instead, the glyphs hidden. -->
      <kbd
        class="c-kbd__key"
        :aria-hidden="ariaLabel ? 'true' : undefined"
        ><slot></slot
      ></kbd>
      <span
        v-if="ariaLabel"
        class="c-kbd__spoken c-visually-hidden"
        >{{ ariaLabel }}</span
      >
    </template>
  </kbd>
</template>

<style scoped>
  .c-kbd {
    position: relative;
    display: inline-flex;
    align-items: center;
    font-family: var(--kbd-font);
    font-size: var(--kbd-size);
    line-height: 1;
    white-space: nowrap;
    vertical-align: baseline;
  }

  .c-kbd__keys {
    display: inline-flex;
    gap: var(--kbd-gap);
    align-items: center;
  }

  /* A key cap: a plate a touch lighter than the page, with a deeper edge
     at its foot, sized by the text it sits in. */
  .c-kbd__key {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--kbd-min-w);
    height: var(--kbd-h);
    /* Taller than the text, it would push the lines apart: the plate
       overhangs above and below instead, as a highlight does. */
    margin-block: var(--kbd-overhang);
    padding: 0 var(--kbd-pad);
    font: inherit;
    font-weight: 500;
    color: var(--kbd-fg);
    background: var(--kbd-bg);
    border: var(--kbd-border);
    border-radius: var(--kbd-radius);
    box-shadow: var(--kbd-edge);
  }

  .c-kbd__symbol {
    font-family: var(--kbd-symbol-font);
    font-size: var(--kbd-symbol-size);
  }

  .c-kbd__then {
    font-family: var(--font-sans);
    font-size: 0.85em;
    color: var(--kbd-then-fg);
  }

  /* In a menu row or a footer: the keys as text, no plates. */
  .c-kbd--plain {
    font-family: inherit;
    font-size: inherit;
  }

  .c-kbd--plain .c-kbd__key {
    min-width: 0;
    height: auto;
    margin-block: 0;
    padding: 0;
    font-weight: inherit;
    color: inherit;
    background: none;
    border: 0;
    box-shadow: none;
  }

  .c-kbd--plain .c-kbd__keys {
    gap: 0.2em;
  }
</style>
