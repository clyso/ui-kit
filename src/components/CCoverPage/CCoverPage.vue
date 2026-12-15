<script setup lang="ts">
  import type { HTMLAttributes } from 'vue';
  import { DEFAULT_MOBILE_BREAKPOINT } from '../../composables/useViewport';
  import WaveStage from '../art/WaveStage.vue';
  import CFooter from '../CFooter/CFooter.vue';
  import CHeader from '../CHeader/CHeader.vue';
  import CLayout from '../CLayout/CLayout.vue';
  import CLogo from '../CLogo/CLogo.vue';

  // One page that fills the window, with no menu: the minimal header, the
  // page's content, the footer, over the design system's waves that fill
  // the window behind them.

  // Native attributes (`HTMLAttributes`) go to the page's root `<div>` (a
  // `CLayout`'s).
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The window width in pixels below which the page switches to its phone
     * layout. It works like the `breakpoint` of `CLayout` and sets that
     * value for the whole app while the page is shown, so give it the same
     * value as your app's own `CLayout`.
     */
    breakpoint?: number;

    /**
     * Where the waves go in the phone layout. `top`: a band across the top
     * of the page, with the content below it. `bottom`: a band across the
     * bottom, behind the footer, for content that fills the top, such as a
     * form.
     */
    mobileWaves?: 'top' | 'bottom';
  }

  withDefaults(defineProps<Props>(), {
    breakpoint: DEFAULT_MOBILE_BREAKPOINT,
    mobileWaves: 'top',
  });

  defineSlots<{
    /**
     * The page's content. It fills the space between the header and the
     * footer; place your content in it, either in the middle (on a card) or
     * on the left, where the waves leave room for text.
     */
    default?: () => unknown;
    /**
     * The left end of the header. By default, the CLYSO wordmark
     * (`CLogo`).
     */
    brand?: () => unknown;
    /**
     * The right end of the header, for links or a `CThemePicker`. The
     * `mobile` value is `true` when the page is in its phone layout. Empty
     * by default.
     */
    end?: (props: { mobile: boolean }) => unknown;
    /**
     * Replaces the plain `CFooter` at the bottom of the page, for example
     * with a `CFooter` that has the app's links and details, or with a line
     * of your own.
     */
    footer?: () => unknown;
  }>();
</script>

<template>
  <CLayout
    class="c-cover-page"
    :class="{ 'c-cover-page--waves-bottom': mobileWaves === 'bottom' }"
    :breakpoint="breakpoint"
  >
    <template #header>
      <CHeader minimal>
        <template #brand>
          <slot name="brand">
            <CLogo />
          </slot>
        </template>

        <template
          v-if="$slots.end"
          #end="{ mobile }"
        >
          <slot
            name="end"
            :mobile="mobile"
          ></slot>
        </template>
      </CHeader>
    </template>

    <WaveStage :narrow="mobileWaves === 'bottom' ? 'foot' : 'top'" />

    <div class="c-cover-page__body">
      <slot></slot>
    </div>

    <template #footer>
      <slot name="footer">
        <CFooter />
      </slot>
    </template>
  </CLayout>
</template>

<style scoped>
  /* The page holds the stage: positioned, and its own stacking context,
     so the waves and the light go behind the content and the footer, and
     the light blends with the page's ground. */
  .c-cover-page {
    position: relative;
    isolation: isolate;
  }

  /* The layout's page holds only the body: a column, so the body takes
     the room between the header and the footer. */
  .c-cover-page :deep(.c-layout__main) {
    display: flex;
    flex-direction: column;
  }

  /* One cell the content fills, whatever it places inside. */
  .c-cover-page__body {
    display: grid;
    flex: 1 0 auto;
  }

  /* The phone layout with the waves at the top: the content starts where
     they have faded. */
  .c-cover-page.c-layout--mobile:not(.c-cover-page--waves-bottom)
    .c-cover-page__body {
    padding-top: var(--cover-page-art-room-narrow);
  }

  /* Over the waves. */
  .c-cover-page__body,
  .c-cover-page :deep(.c-layout__footer) {
    position: relative;
  }

  /* Over the waves and the light, under the footer's words: they sink
     into the ground above the footer, on an eased ramp that draws no edge,
     down to the page's foot, past the layout's gutter under it. The gutter
     is a margin: a page that sets it to a bare 0 makes that one property
     invalid, not the veil's place. */
  .c-cover-page :deep(.c-layout__footer)::before {
    position: absolute;
    inset: calc(-1 * var(--wave-stage-foot-fade)) 0 0;
    z-index: -1;
    margin-bottom: calc(-1 * var(--layout-gutter));
    pointer-events: none;
    content: '';
    background: var(--cover-page-foot-scrim);
    mask-image: var(--wave-stage-foot-ramp);
  }

  /* The phone layout with the waves at the top: nothing to sink at the
     foot. */
  .c-cover-page.c-layout--mobile :deep(.c-layout__footer)::before {
    display: none;
  }

  /* With the waves at the foot: they stand behind the footer, under a
     lighter veil from a little above it; no gutter under it. */
  .c-cover-page--waves-bottom.c-layout--mobile
    :deep(.c-layout__footer)::before {
    top: calc(-1 * var(--space-10));
    display: block;
    margin-bottom: 0;
    background: var(--cover-page-foot-scrim-narrow);
    mask-image: none;
  }

  /* Forced colours: the outlines go behind the footer's ground from its
     top rule down, as in high contrast. */
  @media (forced-colors: active) {
    .c-cover-page--waves-bottom.c-layout--mobile
      :deep(.c-layout__footer)::before {
      forced-color-adjust: none;
      background: linear-gradient(
        180deg,
        transparent var(--space-10),
        Canvas var(--space-10)
      );
    }
  }
</style>
