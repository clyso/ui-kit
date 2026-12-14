<script setup lang="ts">
  import { computed, useId } from 'vue';
  import blueDark from '../../assets/banners/waves-blue-dark.svg';
  import blueLight from '../../assets/banners/waves-blue-light.svg';
  import greenDark from '../../assets/banners/waves-green-dark.svg';
  import greenLight from '../../assets/banners/waves-green-light.svg';
  import greyDark from '../../assets/banners/waves-grey-dark.svg';
  import greyLight from '../../assets/banners/waves-grey-light.svg';
  import blueDarkMarkup from '../../assets/banners/waves-blue-dark.svg?raw';
  import blueLightMarkup from '../../assets/banners/waves-blue-light.svg?raw';
  import greenDarkMarkup from '../../assets/banners/waves-green-dark.svg?raw';
  import greenLightMarkup from '../../assets/banners/waves-green-light.svg?raw';
  import greyDarkMarkup from '../../assets/banners/waves-grey-dark.svg?raw';
  import greyLightMarkup from '../../assets/banners/waves-grey-light.svg?raw';
  import type { GreetingColor } from '../../types/greeting';
  import { readWaveDrawing } from './waveBands';

  // The design system's wave art alone, with no ground under it: the
  // greeting banner draws it over its ground. One drawing per theme; the theme's tokens show one of them. The
  // root is placed and sized by the component that holds it; the art covers
  // it from the right.
  const props = withDefaults(
    defineProps<{
      /** The colourway: the art is the design system's, never recoloured. */
      color?: GreetingColor;
      /** Where the art is held when the box crops it: its middle or its foot. */
      align?: 'center' | 'bottom';
      /**
       * Each wave drifts on its own, slowly: the drawing is put in the page
       * rather than shown as a picture. Still under reduced motion.
       */
      animated?: boolean;
    }>(),
    { color: 'green', align: 'center', animated: false },
  );

  const ART: Record<GreetingColor, { light: string; dark: string }> = {
    blue: { light: blueLight, dark: blueDark },
    green: { light: greenLight, dark: greenDark },
    grey: { light: greyLight, dark: greyDark },
  };

  const art = computed(() => ART[props.color] ?? ART.green);

  const MARKUP: Record<GreetingColor, { light: string; dark: string }> = {
    blue: { light: blueLightMarkup, dark: blueDarkMarkup },
    green: { light: greenLightMarkup, dark: greenDarkMarkup },
    grey: { light: greyLightMarkup, dark: greyDarkMarkup },
  };

  const id = useId();

  // Both themes' drawings, as the pictures: the theme's tokens show one.
  const drawings = computed(() => {
    if (!props.animated) {
      return [];
    }

    const markup = MARKUP[props.color] ?? MARKUP.green;

    return (['light', 'dark'] as const).map((theme) => ({
      theme,
      ...readWaveDrawing(markup[theme], `${id}-${theme}`),
    }));
  });
</script>

<template>
  <span
    class="wave-art"
    :class="`wave-art--${align}`"
    aria-hidden="true"
  >
    <template v-if="animated">
      <svg
        v-for="drawing in drawings"
        :key="drawing.theme"
        class="wave-art__img"
        :class="`wave-art__img--${drawing.theme}`"
        :viewBox="drawing.viewBox"
        :preserveAspectRatio="
          align === 'bottom' ? 'xMaxYMax slice' : 'xMaxYMid slice'
        "
      >
        <!-- eslint-disable-next-line vue/no-v-html -->
        <defs v-html="drawing.defs"></defs>
        <mask
          v-for="band in drawing.bands"
          :id="band.mask"
          :key="band.mask"
          maskUnits="userSpaceOnUse"
        >
          <path
            class="wave-art__shape"
            :class="`wave-art__shape--${band.rank}`"
            :d="band.shape"
            fill="white"
          />
          <path
            v-if="band.under"
            class="wave-art__shape"
            :class="`wave-art__shape--${band.rank - 1}`"
            :d="band.under"
            fill="black"
          />
        </mask>
        <path
          v-for="band in drawing.bands"
          :key="band.mask"
          :d="band.area"
          :fill="`url(#${band.fill})`"
          :fill-opacity="band.opacity"
          :mask="`url(#${band.mask})`"
        />
      </svg>
    </template>
    <template v-else>
      <img
        class="wave-art__img wave-art__img--light"
        :src="art.light"
        alt=""
      />
      <img
        class="wave-art__img wave-art__img--dark"
        :src="art.dark"
        alt=""
      />
    </template>
  </span>
</template>

<style scoped>
  .wave-art {
    display: block;
    pointer-events: none;
    user-select: none;
  }

  /* One of the two shows at a time, filling the box. */
  .wave-art__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: right center;
  }

  .wave-art--bottom .wave-art__img {
    object-position: right bottom;
  }

  .wave-art__img--light {
    display: var(--waves-art-light);
  }

  .wave-art__img--dark {
    display: var(--waves-art-dark);
  }

  /* Each wave drifts at its own pace, towards the corner where the box
     clips it, so no edge shows; a band's shape and the shape cut out of
     the band behind it move together. */
  .wave-art__shape {
    --wave-drift-x: var(--wave-art-drift-x);
    --wave-drift-y: var(--wave-art-drift-y);

    animation: c-wave-drift 18s ease-in-out infinite alternate;
  }

  .wave-art__shape--1 {
    animation-duration: 14s;
  }

  .wave-art__shape--2 {
    animation-duration: 17s;
    animation-delay: -4s;
  }

  .wave-art__shape--3 {
    animation-duration: 21s;
    animation-delay: -9s;
  }

  .wave-art__shape--4 {
    animation-duration: 25s;
    animation-delay: -13s;
  }

  @media (prefers-reduced-motion: reduce) {
    .wave-art__shape {
      animation: none;
    }
  }
</style>
