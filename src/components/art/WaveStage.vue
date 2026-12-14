<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref, useId } from 'vue';

  // The design system's greeting waves drawn large behind a whole page, in
  // layers that drift, under a soft light that follows the pointer and an
  // aurora that wanders. The holder is positioned and isolated (its own
  // stacking context); the stage fills it from behind everything in it.
  // The words go on the left: the art keeps clear of them there.

  // The four layers, back to front. Each also fills the ground under the
  // layers in front of it, so a layer moving away shows the next, never a
  // gap.
  const WAVES = [
    {
      layer: 4,
      d: 'M1005.11 -27.4C1068.47 -62.2 1138.48 -41.35 1138.48 -41.35C1094.31 -14.14 1072.26 48.58 1012.19 77.08C920.67 120.49 805.18 49.17 805.18 250.37H771.88C704.89 83.61 773.92 76.29 844.7 71.42C981.86 62 918.63 20.1 1005.12 -27.41Z M1012.19 77.08C1114.63 28.48 1106.48 -119.59 1286 -21.51V7.38C1092.54 -40.02 1173.55 132.21 1051.93 137.38C967.15 141 924.77 169.55 923.26 250.37H805.18C805.18 49.17 920.67 120.49 1012.19 77.08Z M1051.92 137.38C1173.55 132.2 1092.54 -40.02 1286 7.37V102.47C1286 102.47 1210.87 66.36 1168.48 133.77C1126.09 201.19 1039.81 131.02 1032.24 250.37H923.25C924.76 169.55 967.15 141 1051.92 137.38Z M1168.48 133.77C1210.87 66.36 1286 102.47 1286 102.47V250.37H1032.24C1039.81 131.02 1126.09 201.19 1168.48 133.77Z',
    },
    {
      layer: 3,
      d: 'M1012.19 77.08C1114.63 28.48 1106.48 -119.59 1286 -21.51V7.38C1092.54 -40.02 1173.55 132.21 1051.93 137.38C967.15 141 924.77 169.55 923.26 250.37H805.18C805.18 49.17 920.67 120.49 1012.19 77.08Z M1051.92 137.38C1173.55 132.2 1092.54 -40.02 1286 7.37V102.47C1286 102.47 1210.87 66.36 1168.48 133.77C1126.09 201.19 1039.81 131.02 1032.24 250.37H923.25C924.76 169.55 967.15 141 1051.92 137.38Z M1168.48 133.77C1210.87 66.36 1286 102.47 1286 102.47V250.37H1032.24C1039.81 131.02 1126.09 201.19 1168.48 133.77Z',
    },
    {
      layer: 2,
      d: 'M1051.92 137.38C1173.55 132.2 1092.54 -40.02 1286 7.37V102.47C1286 102.47 1210.87 66.36 1168.48 133.77C1126.09 201.19 1039.81 131.02 1032.24 250.37H923.25C924.76 169.55 967.15 141 1051.92 137.38Z M1168.48 133.77C1210.87 66.36 1286 102.47 1286 102.47V250.37H1032.24C1039.81 131.02 1126.09 201.19 1168.48 133.77Z',
    },
    {
      layer: 1,
      d: 'M1168.48 133.77C1210.87 66.36 1286 102.47 1286 102.47V250.37H1032.24C1039.81 131.02 1126.09 201.19 1168.48 133.77Z',
    },
  ];

  withDefaults(
    defineProps<{
      /**
       * Where the waves stand in the phone layout: a band across the top
       * (the start page), or across the foot, behind the footer (the
       * sign-in page, whose card fills the top).
       */
      narrow?: 'top' | 'foot';
    }>(),
    { narrow: 'top' },
  );

  const id = useId();
  const root = ref<HTMLElement | null>(null);

  // The light follows the pointer, anywhere in the window. Under reduced
  // motion it stays where it rests.
  function follow(event: PointerEvent): void {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const box = root.value?.getBoundingClientRect();

    if (!root.value || !box?.width || !box.height) {
      return;
    }

    root.value.style.setProperty(
      '--_x',
      `${((event.clientX - box.left) / box.width) * 100}%`,
    );
    root.value.style.setProperty(
      '--_y',
      `${((event.clientY - box.top) / box.height) * 100}%`,
    );
  }

  onMounted(() =>
    document.addEventListener('pointermove', follow, { passive: true }),
  );
  onBeforeUnmount(() => document.removeEventListener('pointermove', follow));
</script>

<template>
  <div
    ref="root"
    class="wave-stage"
    :class="{ 'wave-stage--foot': narrow === 'foot' }"
    aria-hidden="true"
  >
    <div class="wave-stage__art">
      <svg
        class="wave-stage__waves"
        viewBox="700 -120 586 368"
        preserveAspectRatio="xMaxYMax slice"
        focusable="false"
      >
        <defs>
          <linearGradient
            :id="`${id}-1`"
            x1="1313"
            y1="273"
            x2="1198"
            y2="138"
            gradientUnits="userSpaceOnUse"
          >
            <stop class="wave-stage__stop wave-stage__stop--1-from" />
            <stop
              class="wave-stage__stop wave-stage__stop--1-to"
              offset="1"
            />
          </linearGradient>
          <linearGradient
            :id="`${id}-2`"
            x1="1180"
            y1="160"
            x2="1062"
            y2="23"
            gradientUnits="userSpaceOnUse"
          >
            <stop class="wave-stage__stop wave-stage__stop--2-from" />
            <stop
              class="wave-stage__stop wave-stage__stop--2-to"
              offset="1"
            />
          </linearGradient>
          <linearGradient
            :id="`${id}-3`"
            x1="1094"
            y1="129"
            x2="1018"
            y2="-29"
            gradientUnits="userSpaceOnUse"
          >
            <stop class="wave-stage__stop wave-stage__stop--3-from" />
            <stop
              class="wave-stage__stop wave-stage__stop--3-to"
              offset="1"
            />
          </linearGradient>
          <linearGradient
            :id="`${id}-4`"
            x1="976"
            y1="150"
            x2="855"
            y2="-46"
            gradientUnits="userSpaceOnUse"
          >
            <stop class="wave-stage__stop wave-stage__stop--4-from" />
            <stop
              class="wave-stage__stop wave-stage__stop--4-to"
              offset="1"
            />
          </linearGradient>
        </defs>
        <!-- Filled, drifting; or, in high contrast, drawn as outlines that
             stay still. -->
        <g class="wave-stage__fills">
          <path
            v-for="wave in WAVES"
            :key="wave.layer"
            class="wave-stage__wave"
            :class="`wave-stage__wave--${wave.layer}`"
            :fill="`url(#${id}-${wave.layer})`"
            :d="wave.d"
          />
        </g>
        <g class="wave-stage__outlines">
          <path
            v-for="wave in WAVES"
            :key="wave.layer"
            class="wave-stage__outline"
            :class="{ 'wave-stage__outline--accent': wave.layer % 2 === 1 }"
            :d="wave.d"
          />
        </g>
      </svg>
    </div>

    <div class="wave-stage__glow">
      <span class="wave-stage__aurora wave-stage__aurora--a"></span>
      <span class="wave-stage__aurora wave-stage__aurora--b"></span>
      <span class="wave-stage__aurora wave-stage__aurora--c"></span>
    </div>
  </div>
</template>

<style scoped>
  /* Not a stacking context of its own: the art and the light go behind
     the holder's content, and the light blends with the art and the
     holder's ground under it. */
  .wave-stage {
    --_x: 70%;
    --_y: 40%;

    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  /* From the bottom right corner, fading out in a ring round the words:
     clear where they are, full strength away from them. */
  .wave-stage__art {
    position: absolute;
    inset: 0;
    z-index: -2;
    mask-image: var(--wave-stage-fade);
  }

  .wave-stage__waves {
    position: absolute;
    right: 0;
    bottom: 0;
    width: var(--wave-stage-waves-w);
    height: 92%;
    mask-image: var(--wave-stage-waves-fade);
  }

  .wave-stage__stop--1-from {
    stop-color: var(--wave-stage-1-from);
  }

  .wave-stage__stop--1-to {
    stop-color: var(--wave-stage-1-to);
  }

  .wave-stage__stop--2-from {
    stop-color: var(--wave-stage-2-from);
  }

  .wave-stage__stop--2-to {
    stop-color: var(--wave-stage-2-to);
  }

  .wave-stage__stop--3-from {
    stop-color: var(--wave-stage-3-from);
  }

  .wave-stage__stop--3-to {
    stop-color: var(--wave-stage-3-to);
  }

  .wave-stage__stop--4-from {
    stop-color: var(--wave-stage-4-from);
  }

  .wave-stage__stop--4-to {
    stop-color: var(--wave-stage-4-to);
  }

  .wave-stage__fills {
    display: var(--wave-stage-fills);
  }

  .wave-stage__wave {
    --wave-drift-x: var(--wave-stage-drift-x);
    --wave-drift-y: var(--wave-stage-drift-y);

    animation: c-wave-drift 18s ease-in-out infinite alternate;
  }

  .wave-stage__wave--1 {
    animation-duration: 14s;
  }

  .wave-stage__wave--2 {
    animation-duration: 17s;
    animation-delay: -4s;
  }

  .wave-stage__wave--3 {
    animation-duration: 21s;
    animation-delay: -9s;
  }

  .wave-stage__wave--4 {
    animation-duration: 25s;
    animation-delay: -13s;
  }

  /* The outlines of high contrast: sharp, still, the front and the third
     layer in the accent. */
  .wave-stage__outlines {
    display: var(--wave-stage-outlines);
  }

  .wave-stage__outline {
    fill: none;
    stroke: var(--wave-stage-stroke);
    stroke-width: var(--wave-stage-stroke-w);
    vector-effect: non-scaling-stroke;
  }

  .wave-stage__outline--accent {
    stroke: var(--wave-stage-stroke-accent);
  }

  /* A soft light that follows the pointer, over an aurora that drifts. */
  .wave-stage__glow {
    position: absolute;
    inset: 0;
    z-index: -1;
    display: var(--wave-stage-glow);
    overflow: hidden;
    pointer-events: none;
    background: radial-gradient(
      var(--wave-stage-glow-size) circle at var(--_x) var(--_y),
      var(--wave-stage-light),
      transparent 60%
    );
    mix-blend-mode: var(--wave-stage-light-blend);
  }

  /* An aurora: three big blurred lights, each on a path, a shape and a beat
     of its own (prime lengths), so the sky never repeats. They drift past
     the edges and back, swell and shrink, and their outline slowly turns
     from a circle into a soft blob and back. */
  .wave-stage__aurora {
    position: absolute;
    width: 62vmax;
    aspect-ratio: 1;
    background: radial-gradient(
      circle at 50% 50%,
      var(--_light),
      transparent 68%
    );
    border-radius: 50%;
    filter: blur(var(--wave-stage-aurora-blur));
    will-change: translate, scale, rotate, border-radius;
  }

  .wave-stage__aurora--a {
    --_light: var(--wave-stage-aurora-a);

    top: -30vmax;
    left: -25vmax;
    animation:
      wave-stage-aurora-a 31s ease-in-out infinite alternate,
      wave-stage-aurora-morph 13s ease-in-out infinite alternate;
  }

  .wave-stage__aurora--b {
    --_light: var(--wave-stage-aurora-b);

    right: -30vmax;
    bottom: -34vmax;
    width: 70vmax;
    animation:
      wave-stage-aurora-b 37s ease-in-out infinite alternate,
      wave-stage-aurora-morph 17s ease-in-out -6s infinite alternate-reverse;
  }

  .wave-stage__aurora--c {
    --_light: var(--wave-stage-aurora-c);

    top: 10vmax;
    left: 30vw;
    width: 38vmax;
    animation:
      wave-stage-aurora-c 23s ease-in-out infinite alternate,
      wave-stage-aurora-morph 11s ease-in-out -3s infinite alternate;
  }

  @keyframes wave-stage-aurora-a {
    from {
      translate: 0 0;
    }

    to {
      translate: 70vw 24vh;
    }
  }

  @keyframes wave-stage-aurora-b {
    from {
      translate: 0 0;
    }

    to {
      translate: -64vw -30vh;
    }
  }

  @keyframes wave-stage-aurora-c {
    0% {
      translate: -30vw 10vh;
    }

    50% {
      translate: 20vw -14vh;
    }

    100% {
      translate: 46vw 22vh;
    }
  }

  @keyframes wave-stage-aurora-morph {
    0% {
      scale: 0.85;
      rotate: 0deg;
      border-radius: 50%;
    }

    50% {
      scale: 1.15;
      rotate: 70deg;
      border-radius: 38% 62% 57% 43% / 45% 36% 64% 55%;
    }

    100% {
      scale: 1;
      rotate: 140deg;
      border-radius: 61% 39% 42% 58% / 56% 61% 39% 44%;
    }
  }

  /* The phone layout of the `CLayout` the stage stands in (below its
     `breakpoint`): the waves are a band across the top, fading at its
     foot. */
  .c-layout--mobile .wave-stage__art {
    mask-image: none;
  }

  .c-layout--mobile .wave-stage__waves {
    top: var(--wave-stage-top-narrow);
    bottom: auto;
    width: 100%;
    height: var(--wave-stage-waves-h-narrow);
    mask-image: var(--wave-stage-waves-fade-narrow);
  }

  /* Or a band across the foot, fading upwards; its holder keeps it from
     the words there, so it keeps its full height as outlines too. */
  .c-layout--mobile .wave-stage--foot .wave-stage__waves {
    top: auto;
    bottom: 0;
    height: var(--wave-stage-h-narrow);
    mask-image: var(--wave-stage-waves-fade-foot-narrow);
  }

  @media (prefers-reduced-motion: reduce) {
    .wave-stage__wave,
    .wave-stage__aurora {
      animation: none;
    }
  }

  /* Forced colours: the outlines of high contrast in the system's colour,
     no light, nothing moving. */
  @media (forced-colors: active) {
    .wave-stage {
      --wave-stage-waves-w: var(--wave-stage-outline-w);
      --wave-stage-waves-h-narrow: var(--wave-stage-outline-h-narrow);
    }

    /* The bands' selectors too, to outweigh their fade. */
    .wave-stage__art,
    .wave-stage__waves,
    .c-layout--mobile .wave-stage__waves,
    .c-layout--mobile .wave-stage--foot .wave-stage__waves {
      mask-image: none;
    }

    .wave-stage__fills,
    .wave-stage__glow {
      display: none;
    }

    .wave-stage__outlines {
      display: inline;
    }

    .wave-stage__outline {
      stroke: CanvasText;
    }
  }
</style>
