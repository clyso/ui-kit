<script setup lang="ts">
  import { computed, useSlots } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import CText from '../CText/CText.vue';
  import CTitle from '../CTitle/CTitle.vue';
  import blueDark from '../../assets/banners/greeting-ground-blue-dark.svg';
  import blueLight from '../../assets/banners/greeting-ground-blue-light.svg';
  import greenDark from '../../assets/banners/greeting-ground-green-dark.svg';
  import greenLight from '../../assets/banners/greeting-ground-green-light.svg';
  import greyDark from '../../assets/banners/greeting-ground-grey-dark.svg';
  import greyLight from '../../assets/banners/greeting-ground-grey-light.svg';
  import WaveArt from '../art/WaveArt.vue';
  import type { GreetingColor } from '../../types/greeting';

  // Native attributes (`HTMLAttributes`) go to its root `<section>`.
  interface Props extends /* @vue-ignore */ Omit<
    HTMLAttributes,
    'title' | 'color'
  > {
    /** The greeting itself: "Good morning, Anna". */
    title: string;

    /** A small line in capitals above the greeting, such as the date or the workspace. */
    eyebrow?: string;

    /**
     * One useful status line under the greeting: "All 14 clusters healthy.
     * 2 migrations in flight." For a line with markup, use the default slot
     * instead.
     */
    description?: string;

    /**
     * The colour of the wave art. Pick one per product and keep it. The art
     * comes from the design system in a version for each theme, and is
     * never recoloured.
     */
    color?: GreetingColor;

    /** Makes the banner taller, for a dashboard where it is the main element. */
    tall?: boolean;
    /**
     * Makes the waves drift slowly, each at its own pace, as on a
     * `CCoverPage`. They stand still when the user has turned motion off.
     */
    animated?: boolean;

    /**
     * The level of the greeting's heading. Use `1` (the default) when the
     * banner opens a dashboard instead of a `CPageHeader`: the greeting is
     * then the page's only `h1`. Use `2` or `3` only when the banner stands
     * under another heading.
     */
    level?: 1 | 2 | 3;
  }

  const props = withDefaults(defineProps<Props>(), {
    eyebrow: undefined,
    description: undefined,
    color: 'green',
    tall: false,
    animated: false,
    level: 1,
  });

  defineSlots<{
    /** The status line with its own markup, used instead of `description`. */
    default?: () => unknown;
    /** One or two buttons after the text, for the next thing to do ("Open fleet"). */
    actions?: () => unknown;
  }>();

  // The ground of the art; its waves are drawn over it by WaveArt.
  const GROUND: Record<GreetingColor, { light: string; dark: string }> = {
    blue: { light: blueLight, dark: blueDark },
    green: { light: greenLight, dark: greenDark },
    grey: { light: greyLight, dark: greyDark },
  };

  const ground = computed(() => GROUND[props.color] ?? GROUND.green);
  const heading = computed(() => `h${props.level}` as const);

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
    <!-- The art for each theme, its ground and its waves; the theme's
         tokens show one of each. -->
    <img
      class="c-greeting__art c-greeting__art--light"
      :src="ground.light"
      alt=""
      aria-hidden="true"
    />
    <img
      class="c-greeting__art c-greeting__art--dark"
      :src="ground.dark"
      alt=""
      aria-hidden="true"
    />
    <WaveArt
      class="c-greeting__art"
      :color="color"
      :animated="animated"
    />
    <span
      class="c-greeting__scrim"
      aria-hidden="true"
    ></span>

    <div class="c-greeting__copy">
      <CText
        v-if="eyebrow"
        class="c-greeting__eyebrow"
        eyebrow
        >{{ eyebrow }}</CText
      >
      <CTitle
        class="c-greeting__title"
        :level="1"
        :tag="heading"
        >{{ title }}</CTitle
      >
      <CText
        v-if="ownSlot() || description"
        class="c-greeting__sub"
        tag="p"
        size="lg"
      >
        <slot v-if="ownSlot()"></slot>
        <template v-else>{{ description }}</template>
      </CText>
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
    /* The waves show with the ground, in the same theme. */
    --waves-art-light: var(--greeting-art-light);
    --waves-art-dark: var(--greeting-art-dark);

    position: relative;
    box-sizing: border-box;
    display: grid;
    align-content: center;
    width: 100%;
    min-height: var(--greeting-min-h);
    padding: var(--space-6) 0;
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
    padding-inline: var(--greeting-pad-x);
    display: grid;
    gap: var(--greeting-gap);
    justify-items: start;
    max-width: min(60%, var(--greeting-copy-max-w));
  }

  /* CText eyebrow, CTitle level 1 at a hero's size and CText lg, in the
     banner's colours. */
  .c-greeting__eyebrow {
    --text-eyebrow-fg: var(--greeting-eyebrow-fg);

    line-height: 1.3;
  }

  .c-greeting__title {
    --title-1-size: var(--greeting-title-size);
    --title-fg: currentColor;

    line-height: 1.15;
    text-wrap: balance;
  }

  .c-greeting--tall .c-greeting__title {
    --title-1-size: var(--greeting-title-size-tall);
  }

  .c-greeting__sub {
    --text-fg: var(--greeting-sub-fg);

    line-height: 1.5;
    text-wrap: pretty;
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
      --title-1-size: var(--greeting-title-size-narrow);
    }
  }
</style>
