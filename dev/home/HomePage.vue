<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue';
  import {
    CButton,
    CKbd,
    CThemePicker,
    DENSITIES,
    THEMES,
    VERSION,
  } from '../../src';
  import ClysoWordmark from '../../src/components/CLogo/ClysoWordmark.vue';
  import { href } from '../base';
  import { GUIDE_PREFIX } from '../guides';
  import { PROGRESS } from '../registry';

  // The landing: one screen, no menu. The design system's waves fill it and
  // drift; the kit's name sits over them. The facts are counted from the
  // code, so a new component shows here without anyone editing this page.

  const emit = defineEmits<{ search: [] }>();

  const DESIGN_SYSTEM = '';

  const FACTS = [
    { value: PROGRESS.done, label: 'components' },
    { value: THEMES.length, label: 'themes' },
    { value: DENSITIES.length, label: 'densities' },
  ];

  // The numbers count up once, as the page opens; at once without motion.
  const shown = ref(FACTS.map(() => 0));
  let frame = 0;

  onMounted(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const step = (now: number) => {
      const t = still ? 1 : Math.min(1, (now - start) / 1200);
      const eased = 1 - (1 - t) ** 3;

      shown.value = FACTS.map((fact) => Math.round(fact.value * eased));

      if (t < 1) {
        frame = requestAnimationFrame(step);
      }
    };

    frame = requestAnimationFrame(step);
  });
  onBeforeUnmount(() => cancelAnimationFrame(frame));

  // The light follows the pointer across the waves.
  const stage = ref<HTMLElement | null>(null);

  function follow(event: PointerEvent): void {
    const el = stage.value;
    const box = el?.getBoundingClientRect();

    if (!el || !box) {
      return;
    }

    el.style.setProperty(
      '--x',
      `${((event.clientX - box.left) / box.width) * 100}%`,
    );
    el.style.setProperty(
      '--y',
      `${((event.clientY - box.top) / box.height) * 100}%`,
    );
  }
</script>

<template>
  <div
    ref="stage"
    class="landing"
    @pointermove="follow"
  >
    <!-- The waves of the design system's greeting, drawn large, in layers
         that drift. Each layer also fills the ground under the layers in
         front of it, so a layer moving away shows the next, never a gap. -->
    <div
      class="landing__art"
      aria-hidden="true"
    >
      <svg
        class="landing__waves"
        viewBox="700 -120 586 368"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <!-- Colours from the kit's tokens, set in the style below. -->
          <linearGradient
            id="lw1"
            x1="1313"
            y1="273"
            x2="1198"
            y2="138"
            gradientUnits="userSpaceOnUse"
          >
            <stop class="landing__stop landing__stop--1a" />
            <stop
              class="landing__stop landing__stop--1b"
              offset="1"
            />
          </linearGradient>
          <linearGradient
            id="lw2"
            x1="1180"
            y1="160"
            x2="1062"
            y2="23"
            gradientUnits="userSpaceOnUse"
          >
            <stop class="landing__stop landing__stop--2a" />
            <stop
              class="landing__stop landing__stop--2b"
              offset="1"
            />
          </linearGradient>
          <linearGradient
            id="lw3"
            x1="1094"
            y1="129"
            x2="1018"
            y2="-29"
            gradientUnits="userSpaceOnUse"
          >
            <stop class="landing__stop landing__stop--3a" />
            <stop
              class="landing__stop landing__stop--3b"
              offset="1"
            />
          </linearGradient>
          <linearGradient
            id="lw4"
            x1="976"
            y1="150"
            x2="855"
            y2="-46"
            gradientUnits="userSpaceOnUse"
          >
            <stop class="landing__stop landing__stop--4a" />
            <stop
              class="landing__stop landing__stop--4b"
              offset="1"
            />
          </linearGradient>
        </defs>
        <path
          class="landing__wave landing__wave--4"
          fill="url(#lw4)"
          d="M1005.11 -27.4C1068.47 -62.2 1138.48 -41.35 1138.48 -41.35C1094.31 -14.14 1072.26 48.58 1012.19 77.08C920.67 120.49 805.18 49.17 805.18 250.37H771.88C704.89 83.61 773.92 76.29 844.7 71.42C981.86 62 918.63 20.1 1005.12 -27.41Z M1012.19 77.08C1114.63 28.48 1106.48 -119.59 1286 -21.51V7.38C1092.54 -40.02 1173.55 132.21 1051.93 137.38C967.15 141 924.77 169.55 923.26 250.37H805.18C805.18 49.17 920.67 120.49 1012.19 77.08Z M1051.92 137.38C1173.55 132.2 1092.54 -40.02 1286 7.37V102.47C1286 102.47 1210.87 66.36 1168.48 133.77C1126.09 201.19 1039.81 131.02 1032.24 250.37H923.25C924.76 169.55 967.15 141 1051.92 137.38Z M1168.48 133.77C1210.87 66.36 1286 102.47 1286 102.47V250.37H1032.24C1039.81 131.02 1126.09 201.19 1168.48 133.77Z"
        />
        <path
          class="landing__wave landing__wave--3"
          fill="url(#lw3)"
          d="M1012.19 77.08C1114.63 28.48 1106.48 -119.59 1286 -21.51V7.38C1092.54 -40.02 1173.55 132.21 1051.93 137.38C967.15 141 924.77 169.55 923.26 250.37H805.18C805.18 49.17 920.67 120.49 1012.19 77.08Z M1051.92 137.38C1173.55 132.2 1092.54 -40.02 1286 7.37V102.47C1286 102.47 1210.87 66.36 1168.48 133.77C1126.09 201.19 1039.81 131.02 1032.24 250.37H923.25C924.76 169.55 967.15 141 1051.92 137.38Z M1168.48 133.77C1210.87 66.36 1286 102.47 1286 102.47V250.37H1032.24C1039.81 131.02 1126.09 201.19 1168.48 133.77Z"
        />
        <path
          class="landing__wave landing__wave--2"
          fill="url(#lw2)"
          d="M1051.92 137.38C1173.55 132.2 1092.54 -40.02 1286 7.37V102.47C1286 102.47 1210.87 66.36 1168.48 133.77C1126.09 201.19 1039.81 131.02 1032.24 250.37H923.25C924.76 169.55 967.15 141 1051.92 137.38Z M1168.48 133.77C1210.87 66.36 1286 102.47 1286 102.47V250.37H1032.24C1039.81 131.02 1126.09 201.19 1168.48 133.77Z"
        />
        <path
          class="landing__wave landing__wave--1"
          fill="url(#lw1)"
          d="M1168.48 133.77C1210.87 66.36 1286 102.47 1286 102.47V250.37H1032.24C1039.81 131.02 1126.09 201.19 1168.48 133.77Z"
        />
      </svg>
    </div>
    <div
      class="landing__glow"
      aria-hidden="true"
    >
      <span class="landing__aurora landing__aurora--a"></span>
      <span class="landing__aurora landing__aurora--b"></span>
      <span class="landing__aurora landing__aurora--c"></span>
    </div>

    <header class="landing__bar">
      <a
        class="landing__home"
        :href="href('')"
        aria-label="CLYSO UI Kit, home"
      >
        <ClysoWordmark class="landing__mark" />
      </a>
      <nav
        class="landing__nav"
        aria-label="Main"
      >
        <CButton
          variant="ghost"
          size="sm"
          :href="href('overview')"
          >Components</CButton
        >
        <CButton
          variant="ghost"
          size="sm"
          :href="href(`${GUIDE_PREFIX}getting-started`)"
          >Guides</CButton
        >
        <CButton
          variant="ghost"
          size="sm"
          :href="DESIGN_SYSTEM"
          target="_blank"
          rel="noopener"
          >Design system ↗</CButton
        >
        <CButton
          class="landing__search"
          variant="ghost"
          size="sm"
          icon="search"
          label="Search"
          @click="emit('search')"
        />
        <CThemePicker />
      </nav>
    </header>

    <main class="landing__main">
      <h1 class="landing__title">
        <ClysoWordmark class="landing__logo" />
        <span class="landing__kit">UI Kit</span>
      </h1>
      <p class="landing__lead">
        The components of CLYSO’s storage consoles: built to the design system,
        ready in every theme and density.
      </p>
      <div class="landing__actions">
        <CButton
          variant="primary"
          size="lg"
          :href="href(`${GUIDE_PREFIX}getting-started`)"
          >Get started</CButton
        >
        <CButton
          size="lg"
          icon="grid"
          :href="href('overview')"
          >Browse components</CButton
        >
      </div>
      <p class="landing__hint">
        Or find one anywhere with <CKbd keys="mod+k" />
      </p>
    </main>

    <footer class="landing__facts">
      <span
        v-for="(fact, index) in FACTS"
        :key="fact.label"
        class="landing__fact"
      >
        <b>{{ shown[index] }}</b> {{ fact.label }}
      </span>
      <span class="landing__fact landing__version">v{{ VERSION }}</span>
    </footer>
  </div>
</template>

<style scoped>
  /* ── The stage: the whole window, the waves over a ground ── */

  .landing {
    --x: 70%;
    --y: 40%;
    /* Everything from the kit's tokens: the ground is the pages' own, the
       waves the brand's lime let into it, deeper towards the back. */
    --green: var(--clyso-lime-deep);
    --ink: var(--fg-1);
    --ink-soft: var(--fg-2);
    --glow: color-mix(in oklab, var(--clyso-lime) 45%, transparent);
    /* Light: the lights tint the white ground (multiply); on dark they
       brighten it (soft-light). White would show on neither light ground. */
    --glow-blend: multiply;
    --aurora-a: color-mix(in oklab, var(--clyso-lime) 55%, transparent);
    --aurora-b: color-mix(in oklab, var(--green) 30%, transparent);
    --aurora-c: color-mix(in oklab, var(--clyso-lime-2) 40%, transparent);
    --kit-a: var(--fg-1);
    --kit-b: color-mix(in oklab, var(--green) 55%, var(--fg-1));
    --kit-c: color-mix(in oklab, var(--green) 30%, var(--fg-1));

    position: relative;
    box-sizing: border-box;
    display: grid;
    grid-template-rows: auto 1fr auto;
    min-height: 100dvh;
    overflow: hidden;
    isolation: isolate;
    color: var(--ink);
    background: var(--bg);
  }

  /* From the bottom right corner, dissolving on a diagonal towards the
     words, which keep a clean ground. */
  /* The art fades out in a ring round the name and the buttons: clear
     where the words are, full strength away from them. */
  .landing__art {
    position: absolute;
    inset: 0;
    z-index: -2;
    mask-image: radial-gradient(
      ellipse 34% 46% at 24% 50%,
      transparent 55%,
      #000000 100%
    );
  }

  .landing__waves {
    position: absolute;
    right: 0;
    bottom: 0;
    width: min(68vw, 1180px);
    height: 92%;
    /* Its own left edge fades too, below the ring. */
    mask-image: linear-gradient(90deg, transparent 0%, #000000 30%);
  }

  .landing__stop--1a {
    stop-color: var(--clyso-lime);
  }

  .landing__stop--1b {
    stop-color: var(--green);
  }

  .landing__stop--2a {
    stop-color: color-mix(in oklab, var(--green) 85%, var(--bg));
  }

  .landing__stop--2b {
    stop-color: color-mix(in oklab, var(--green) 55%, var(--bg));
  }

  .landing__stop--3a {
    stop-color: color-mix(in oklab, var(--green) 60%, var(--bg));
  }

  .landing__stop--3b {
    stop-color: color-mix(in oklab, var(--green) 32%, var(--bg));
  }

  .landing__stop--4a {
    stop-color: color-mix(in oklab, var(--green) 38%, var(--bg));
  }

  .landing__stop--4b {
    stop-color: color-mix(in oklab, var(--green) 14%, var(--bg));
  }

  .landing__wave {
    animation: landing-drift 18s ease-in-out infinite alternate;
  }

  .landing__wave--1 {
    animation-duration: 14s;
  }

  .landing__wave--2 {
    animation-duration: 17s;
    animation-delay: -4s;
  }

  .landing__wave--3 {
    animation-duration: 21s;
    animation-delay: -9s;
  }

  .landing__wave--4 {
    animation-duration: 25s;
    animation-delay: -13s;
  }

  /* Towards the corner, where the window clips them: no edge shows. */
  @keyframes landing-drift {
    from {
      transform: translate(0, 0);
    }

    to {
      transform: translate(20px, 14px);
    }
  }

  /* A soft light that follows the pointer, over an aurora that drifts. */
  .landing__glow {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    overflow: hidden;
    background: radial-gradient(
      600px circle at var(--x) var(--y),
      var(--glow),
      transparent 60%
    );
    mix-blend-mode: var(--glow-blend);
  }

  /* An aurora: three big blurred lights, each on a path, a shape and a beat
     of its own (prime lengths), so the sky never repeats. They drift past
     the edges and back, swell and shrink, and their outline slowly turns
     from a circle into a soft blob and back. */
  .landing__aurora {
    position: absolute;
    width: 62vmax;
    aspect-ratio: 1;
    background: radial-gradient(
      circle at 50% 50%,
      var(--_light),
      transparent 68%
    );
    border-radius: 50%;
    filter: blur(24px);
    will-change: translate, scale, rotate, border-radius;
  }

  .landing__aurora--a {
    --_light: var(--aurora-a);

    top: -30vmax;
    left: -25vmax;
    animation:
      landing-aurora-a 31s ease-in-out infinite alternate,
      landing-aurora-morph 13s ease-in-out infinite alternate;
  }

  .landing__aurora--b {
    --_light: var(--aurora-b);

    right: -30vmax;
    bottom: -34vmax;
    width: 70vmax;
    animation:
      landing-aurora-b 37s ease-in-out infinite alternate,
      landing-aurora-morph 17s ease-in-out -6s infinite alternate-reverse;
  }

  .landing__aurora--c {
    --_light: var(--aurora-c);

    top: 10vmax;
    left: 30vw;
    width: 38vmax;
    animation:
      landing-aurora-c 23s ease-in-out infinite alternate,
      landing-aurora-morph 11s ease-in-out -3s infinite alternate;
  }

  @keyframes landing-aurora-a {
    from {
      translate: 0 0;
    }

    to {
      translate: 70vw 24vh;
    }
  }

  @keyframes landing-aurora-b {
    from {
      translate: 0 0;
    }

    to {
      translate: -64vw -30vh;
    }
  }

  @keyframes landing-aurora-c {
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

  @keyframes landing-aurora-morph {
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

  /* ── The bar ── */

  .landing__bar {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    justify-content: space-between;
    padding: var(--space-4) clamp(var(--space-4), 5vw, var(--space-10));
  }

  .landing__home {
    display: inline-flex;
    color: var(--ink);
    border-radius: var(--radius-sm);
  }

  .landing__home:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
  }

  .landing__mark {
    width: auto;
    height: 18px;
    fill: currentColor;
  }

  .landing__nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    align-items: center;
    justify-content: flex-end;
  }

  /* ── The name, the line, the way in ── */

  .landing__main {
    display: grid;
    gap: var(--space-5);
    align-content: center;
    justify-items: start;
    max-width: 720px;
    padding: var(--space-6) clamp(var(--space-4), 7vw, 120px);
  }

  .landing__title {
    display: grid;
    gap: var(--space-5);
    margin: 0;
    color: var(--ink);
  }

  .landing__logo {
    width: clamp(220px, 32vw, 420px);
    height: auto;
    fill: currentColor;
    animation: landing-rise 900ms var(--ease-precise) both;
  }

  /* "UI Kit" in the display face, a slow shimmer of the brand greens. */
  .landing__kit {
    font-family: var(--font-display);
    font-size: clamp(32px, 4.6vw, 64px);
    font-weight: 600;
    line-height: 0.95;
    letter-spacing: -0.03em;
    background: linear-gradient(
      100deg,
      var(--kit-a) 0%,
      var(--kit-b) 30%,
      var(--kit-c) 50%,
      var(--kit-b) 70%,
      var(--kit-a) 100%
    );
    background-size: 250% 100%;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    animation:
      landing-rise 900ms 120ms var(--ease-precise) both,
      landing-shimmer 7s ease-in-out infinite;
  }

  @keyframes landing-shimmer {
    0%,
    100% {
      background-position: 0% 50%;
    }

    50% {
      background-position: 100% 50%;
    }
  }

  @keyframes landing-rise {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
  }

  .landing__lead {
    max-width: 44ch;
    margin: 0;
    font-size: var(--fs-md);
    line-height: 1.5;
    color: var(--ink-soft);
    text-wrap: pretty;
    animation: landing-rise 900ms 240ms var(--ease-precise) both;
  }

  .landing__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    animation: landing-rise 900ms 360ms var(--ease-precise) both;
  }

  .landing__hint {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--ink-soft);
    animation: landing-rise 900ms 480ms var(--ease-precise) both;
  }

  /* ── The facts, counted from the code ── */

  .landing__facts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-6);
    padding: var(--space-5) clamp(var(--space-4), 7vw, 120px) var(--space-6);
    font-size: var(--fs-sm);
    color: var(--ink-soft);
  }

  .landing__fact b {
    font-family: var(--font-display);
    font-size: var(--fs-h4);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
  }

  .landing__version {
    align-self: end;
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
  }

  @media (max-width: 640px) {
    .landing__art {
      mask-image: none;
    }

    .landing__waves {
      top: 56px;
      bottom: auto;
      width: 100%;
      height: 42%;
      mask-image: linear-gradient(180deg, #000000 55%, transparent 100%);
    }

    .landing__nav > :not(.landing__search, :last-child) {
      display: none;
    }

    .landing__main {
      align-content: end;
    }

    .landing__version {
      margin-left: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .landing__wave,
    .landing__glow,
    .landing__aurora,
    .landing__logo,
    .landing__kit,
    .landing__lead,
    .landing__actions,
    .landing__hint {
      animation: none;
    }
  }
</style>

<style>
  /* Per theme: the theme's class is on <html>, outside this component, so
     these rules are not scoped. The ground is the kit's --bg in each. */
  .surface-dark .landing {
    --ink: var(--fg-1);
    --ink-soft: var(--fg-2);
    --glow: color-mix(in oklab, var(--clyso-lime) 22%, transparent);
    --aurora-a: color-mix(in oklab, var(--clyso-lime) 38%, transparent);
    --aurora-b: color-mix(in oklab, var(--green) 40%, transparent);
    --aurora-c: rgba(255, 255, 255, 0.3);
    --glow-blend: soft-light;
    --kit-a: var(--clyso-lime-deep);
    --kit-b: var(--clyso-lime);
    --kit-c: var(--clyso-lime-2);
  }

  /* High contrast: no art, no glow; black, white and the one yellow. */
  .surface-hc .landing {
    --ink: var(--fg-1);
    --ink-soft: var(--fg-1);
    --kit-a: var(--accent);
    --kit-b: var(--accent);
    --kit-c: var(--accent);
  }

  /* The waves as outlines: no fill over the ground, nothing moving. */
  .surface-hc .landing__glow {
    display: none;
  }

  /* Lines are sharp, not faded: they keep clear of the words instead. */
  .surface-hc .landing__art {
    mask-image: none;
  }

  .surface-hc .landing__waves {
    width: min(56vw, 980px);
    mask-image: none;
  }

  .surface-hc .landing__wave {
    fill: none;
    stroke: var(--fg-1);
    stroke-width: 2px;
    vector-effect: non-scaling-stroke;
    opacity: 1;
    animation: none;
  }

  .surface-hc .landing__wave--1,
  .surface-hc .landing__wave--3 {
    stroke: var(--accent);
  }
</style>
