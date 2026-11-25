<script setup lang="ts">
  import { computed, useSlots } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import blueDark from '../../assets/banners/greeting-blue-dark.svg';
  import blueLight from '../../assets/banners/greeting-blue-light.svg';
  import greenDark from '../../assets/banners/greeting-green-dark.svg';
  import greenLight from '../../assets/banners/greeting-green-light.svg';
  import greyDark from '../../assets/banners/greeting-grey-dark.svg';
  import greyLight from '../../assets/banners/greeting-grey-light.svg';
  import type { GreetingColor } from '../../types/greeting';

  interface Props {
    /** The greeting itself: "Good morning, Anna". */
    title: string;

    /** A small line in capitals above it: the date, the workspace. */
    eyebrow?: string;

    /**
     * One useful status line under it: "All 14 clusters healthy. 2
     * migrations in flight." Markup goes in the default slot.
     */
    subtitle?: string;

    /**
     * The colourway of the wave art: pick one per product and keep it.
     * The art is the design system's, chosen by theme, never recoloured.
     */
    color?: GreetingColor;

    /** Taller, for a hero dashboard. */
    tall?: boolean;

    /** The heading's level, as the page's outline needs it. */
    level?: 1 | 2 | 3;
  }

  const props = withDefaults(defineProps<Props>(), {
    eyebrow: undefined,
    subtitle: undefined,
    color: 'green',
    tall: false,
    level: 2,
  });

  defineSlots<{
    /** The status line with markup of its own, in place of `subtitle`. */
    default?: () => unknown;
    /** At the end of the copy: one or two buttons ("Open fleet"). */
    actions?: () => unknown;
  }>();

  const ART: Record<GreetingColor, { light: string; dark: string }> = {
    blue: { light: blueLight, dark: blueDark },
    green: { light: greenLight, dark: greenDark },
    grey: { light: greyLight, dark: greyDark },
  };

  const art = computed(() => ART[props.color] ?? ART.green);
  const heading = computed(() => `h${props.level}`);

  // A slot passed but empty does not count (a wrapper that always forwards
  // it). Slots are not reactive: read on every render.
  const slots = useSlots();
  const ownSlot = (): boolean => hasContent(slots.default?.());
  const ownActions = (): boolean => hasContent(slots.actions?.());
</script>

<template>
  <section
    class="c-greeting"
    :class="{ 'c-greeting--tall': tall }"
  >
    <!-- The art for each theme; the theme's tokens show one of them. -->
    <img
      class="c-greeting__art c-greeting__art--light"
      :src="art.light"
      alt=""
      aria-hidden="true"
    />
    <img
      class="c-greeting__art c-greeting__art--dark"
      :src="art.dark"
      alt=""
      aria-hidden="true"
    />
    <span
      class="c-greeting__scrim"
      aria-hidden="true"
    ></span>

    <div class="c-greeting__copy">
      <span
        v-if="eyebrow"
        class="c-greeting__eyebrow"
        >{{ eyebrow }}</span
      >
      <component
        :is="heading"
        class="c-greeting__title"
        >{{ title }}</component
      >
      <p
        v-if="ownSlot() || subtitle"
        class="c-greeting__sub"
      >
        <slot v-if="ownSlot()"></slot>
        <template v-else>{{ subtitle }}</template>
      </p>
      <div
        v-if="ownActions()"
        class="c-greeting__actions"
      >
        <slot name="actions"></slot>
      </div>
    </div>
  </section>
</template>

<style scoped>
  .c-greeting {
    position: relative;
    box-sizing: border-box;
    display: grid;
    align-content: center;
    width: 100%;
    min-height: var(--greeting-min-h);
    padding: 24px 0;
    overflow: hidden;
    color: var(--greeting-fg);
    background: var(--greeting-bg);
    border: var(--greeting-frame);
    border-radius: var(--greeting-radius);
    container-type: inline-size;
  }

  .c-greeting--tall {
    min-height: var(--greeting-tall-min-h);
  }

  /* The art fills the banner from the right, as the design system lays it. */
  .c-greeting__art {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: right center;
    pointer-events: none;
    user-select: none;
  }

  /* Right to left the copy starts on the right: the art and the scrim
     turn round with it. */
  .c-greeting:dir(rtl) .c-greeting__art,
  .c-greeting:dir(rtl) .c-greeting__scrim {
    transform: scaleX(-1);
  }

  .c-greeting__art--light {
    display: var(--greeting-art-light);
  }

  .c-greeting__art--dark {
    display: var(--greeting-art-dark);
  }

  /* Under the copy, over the art: the words keep their contrast. */
  .c-greeting__scrim {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: var(--greeting-scrim);
  }

  /* The side padding follows the banner's width, not the window's. */
  .c-greeting__copy {
    position: relative;
    box-sizing: border-box;
    padding-inline: clamp(20px, 4cqi, 48px);
    display: grid;
    gap: 6px;
    justify-items: start;
    max-width: min(60%, 640px);
  }

  /* The same eyebrow as a modal's and a drawer's. */
  .c-greeting__eyebrow {
    font-family: var(--font-sans);
    font-size: 10px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--greeting-eyebrow-fg);
  }

  .c-greeting__title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.01em;
    text-wrap: balance;
    color: inherit;
  }

  .c-greeting--tall .c-greeting__title {
    font-size: 36px;
  }

  .c-greeting__sub {
    margin: 0;
    font-family: var(--font-sans);
    font-size: 14px;
    line-height: 1.5;
    text-wrap: pretty;
    color: var(--greeting-sub-fg);
  }

  .c-greeting__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-3);
  }

  /* Narrow: the copy takes the width, a little smaller. */
  @container (max-width: 640px) {
    .c-greeting__copy {
      max-width: none;
    }

    .c-greeting__scrim {
      background: var(--greeting-scrim-narrow);
    }

    .c-greeting__title,
    .c-greeting--tall .c-greeting__title {
      font-size: 26px;
    }
  }
</style>
