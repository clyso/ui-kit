<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue';
  import {
    CButton,
    CCoverPage,
    CKbd,
    CLogo,
    CText,
    CLanguagePicker,
    CThemePicker,
    DENSITIES,
    THEMES,
    VERSION,
  } from '../../src';
  import { href } from '../base';
  import { ui } from '../i18n';
  import { LANGUAGES, language } from '../i18n/language';
  import { GUIDE_PREFIX } from '../guides';
  import { PROGRESS } from '../registry';

  // The landing: a cover page, the kit's name over its waves. The facts
  // are counted from the code, so a new component shows here without
  // anyone editing this page.

  const emit = defineEmits<{ search: [] }>();

  const FACTS = [
    { value: PROGRESS.done, key: 'components' as const },
    { value: THEMES.length, key: 'themes' as const },
    { value: DENSITIES.length, key: 'densities' as const },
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
</script>

<template>
  <CCoverPage class="home">
    <template #brand>
      <CLogo
        :href="href('')"
        :aria-label="ui.home"
      />
    </template>

    <template #end="{ mobile }">
      <nav
        class="home__nav"
        :aria-label="ui.start.main"
      >
        <template v-if="!mobile">
          <CButton
            variant="ghost"
            size="sm"
            :href="href('overview')"
            >{{ ui.components }}</CButton
          >
          <CButton
            variant="ghost"
            size="sm"
            :href="href(`${GUIDE_PREFIX}getting-started`)"
            >{{ ui.guides }}</CButton
          >
        </template>
        <CButton
          variant="ghost"
          size="sm"
          icon="search"
          :label="ui.search"
          @click="emit('search')"
        />
        <CThemePicker />
        <CLanguagePicker
          v-model="language"
          :languages="LANGUAGES"
        />
      </nav>
    </template>

    <div class="home__body">
      <h1 class="home__title">
        <CLogo class="home__mark" />
        <span class="home__product">UI Kit</span>
      </h1>

      <p class="home__lead">{{ ui.start.lead }}</p>
      <div class="home__actions">
        <CButton
          variant="solid"
          size="lg"
          :href="href(`${GUIDE_PREFIX}getting-started`)"
          >{{ ui.start.getStarted }}</CButton
        >
        <CButton
          size="lg"
          icon="grid"
          :href="href('overview')"
          >{{ ui.start.browse }}</CButton
        >
      </div>
      <p class="home__hint">
        {{ ui.start.findAnywhere }} <CKbd keys="mod+k" />
      </p>
    </div>

    <template #footer>
      <div class="home__foot">
        <footer class="home__facts">
          <span
            v-for="(fact, index) in FACTS"
            :key="fact.key"
            class="home__fact"
          >
            <CText
              class="home__count"
              tone="strong"
              strong
              >{{ shown[index] }}</CText
            >
            {{ ui.start.facts[fact.key](shown[index] ?? 0) }}
          </span>
          <span class="home__fact home__version">v{{ VERSION }}</span>
        </footer>
      </div>
    </template>
  </CCoverPage>
</template>

<style scoped>
  /* ── The page: the cover page's gutters are off, its header keeps the
     words' inset ── */

  .home {
    --home-pad-x: clamp(var(--space-4), 7vw, 120px);
    --home-content-w: 520px;
    /* The wordmark 220 to 420 px wide, as a height. */
    --home-mark-h: calc(clamp(220px, 32vw, 420px) * 63.493 / 283.465);
    --home-product-size: clamp(32px, 4.6vw, 64px);
    /* How far the words rise as they come in. */
    --home-enter-y: 16px;
    --home-fg: var(--fg-1);
    /* The kit's name shimmers through these, slowly. */
    --home-kit-a: var(--fg-1);
    --home-kit-b: color-mix(in oklab, var(--clyso-lime-deep) 45%, var(--fg-1));
    --home-kit-c: color-mix(in oklab, var(--clyso-lime-deep) 30%, var(--fg-1));
    --layout-gap: 0;
    --layout-gutter: 0;
    --layout-main-pad-x: 0;
    --layout-main-pad-x-mobile: 0;
    --header-pad-x: clamp(var(--space-4), 5vw, var(--space-10));
  }

  [data-theme='dark'] .home {
    --home-kit-a: var(--clyso-lime-deep);
    --home-kit-b: var(--clyso-lime);
    --home-kit-c: var(--clyso-lime-2);
  }

  [data-theme='hc'] .home {
    --home-kit-a: var(--accent);
    --home-kit-b: var(--accent);
    --home-kit-c: var(--accent);
  }

  .home__body {
    display: grid;
    gap: var(--space-5);
    align-content: center;
    max-width: calc(var(--home-content-w) + 2 * var(--home-pad-x));
    padding: var(--space-6) var(--home-pad-x);
  }

  .home__title {
    --logo-clyso-only-h: var(--home-mark-h);
    --logo-clyso-only-fg: var(--home-fg);

    display: grid;
    gap: var(--space-5);
    margin: 0;
    color: var(--home-fg);
  }

  .home__mark {
    animation: home-rise 900ms var(--ease-precise) both;
  }

  /* The kit's name in the display face, a slow shimmer of the brand's
     greens. */
  .home__product {
    font-family: var(--font-display);
    font-size: var(--home-product-size);
    /* The gradient fills the box only: room under the line for
       descenders, given back below. */
    padding-bottom: 0.2em;
    margin-bottom: -0.2em;
    font-weight: 600;
    line-height: 0.95;
    letter-spacing: -0.03em;
    background: linear-gradient(
      100deg,
      var(--home-kit-a) 0%,
      var(--home-kit-b) 30%,
      var(--home-kit-c) 50%,
      var(--home-kit-b) 70%,
      var(--home-kit-a) 100%
    );
    background-size: 250% 100%;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    animation:
      home-rise 900ms 120ms var(--ease-precise) both,
      home-shimmer 7s ease-in-out infinite;
  }

  /* The rest rises in after the title, one block after another. */
  .home__body > :not(.home__title) {
    animation: home-rise 900ms 240ms var(--ease-precise) both;
  }

  .home__body > :nth-child(3) {
    animation-delay: 360ms;
  }

  .home__body > :nth-child(4) {
    animation-delay: 480ms;
  }

  @keyframes home-shimmer {
    0%,
    100% {
      background-position: 0% 50%;
    }

    50% {
      background-position: 100% 50%;
    }
  }

  @keyframes home-rise {
    from {
      opacity: 0;
      transform: translateY(var(--home-enter-y));
    }
  }

  .home__foot {
    padding: 0 var(--home-pad-x);
  }

  /* The phone layout: the waves are a band at the top; the words stand at
     the foot, never higher than where the waves have faded. */
  .home.c-layout--mobile .home__body {
    align-content: end;
  }

  /* ── The words ── */

  .home__nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    align-items: center;
    justify-content: flex-end;
  }

  .home__lead {
    max-width: 44ch;
    margin: 0;
    font-size: var(--fs-md);
    line-height: 1.5;
    color: var(--fg-2);
    text-wrap: pretty;
  }

  .home__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  .home__hint {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }

  /* ── The facts, counted from the code ── */

  .home__facts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-6);
    padding: var(--space-5) 0 var(--space-6);
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }

  .home__fact .home__count {
    font-family: var(--font-display);
    font-size: var(--fs-h4);
    font-variant-numeric: tabular-nums;
  }

  .home__version {
    align-self: end;
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
  }

  @media (max-width: 640px) {
    .home__version {
      margin-left: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .home__mark,
    .home__product,
    .home__body > * {
      animation: none;
    }
  }

  @media (forced-colors: active) {
    .home__product {
      background: none;
      -webkit-text-fill-color: CanvasText;
    }
  }
</style>
