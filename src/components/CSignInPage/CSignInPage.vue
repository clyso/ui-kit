<script setup lang="ts">
  import type { HTMLAttributes } from 'vue';
  import { DEFAULT_MOBILE_BREAKPOINT } from '../../composables/useViewport';
  import CCard from '../CCard/CCard.vue';
  import CCoverPage from '../CCoverPage/CCoverPage.vue';
  import CLogo from '../CLogo/CLogo.vue';
  import CText from '../CText/CText.vue';
  import CTitle from '../CTitle/CTitle.vue';

  // A cover page with one card in two halves (the brand, the form) in its
  // middle: the minimal header, the footer and the waves come from it.

  // Native attributes (`HTMLAttributes`) go to the page's root `<div>` (a
  // `CLayout`'s).
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /** The heading above the form, which is the page's only `h1`: "Sign in". */
    title?: string;

    /**
     * A line under the title that says what the account gives access to
     * ("to CLYSO Enterprise Storage").
     */
    description?: string;

    /**
     * The window width in pixels below which the page switches to its phone
     * layout. It works like the `breakpoint` of `CLayout` and sets that
     * value for the whole app while the page is shown, so give it the same
     * value as your app's own `CLayout`.
     */
    breakpoint?: number;
  }

  withDefaults(defineProps<Props>(), {
    title: undefined,
    description: undefined,
    breakpoint: DEFAULT_MOBILE_BREAKPOINT,
  });

  defineSlots<{
    /**
     * The form: a `CForm` with its fields and a `<CButton type="submit"
     * variant="solid" block>`. When a sign-in fails, put a `CAlert` above
     * the form; put single sign-on buttons under it.
     */
    default?: () => unknown;
    /**
     * The brand half of the card, beside the form (above it on a narrow
     * screen). Put the product's name in it as a `CTitle` with
     * `size="display"` and its tagline as a `CText`; they take the colours
     * and sizes of the brand half. By default, the CLYSO wordmark.
     */
    logo?: () => unknown;
    /**
     * The left end of the header. By default, the CLYSO wordmark
     * (`CLogo`).
     */
    brand?: () => unknown;
    /**
     * The right end of the header, for example for a `CThemePicker`. The
     * `mobile` value is `true` when the page is in its phone layout. Empty
     * by default.
     */
    end?: (props: { mobile: boolean }) => unknown;
    /**
     * Replaces the plain `CFooter` at the bottom of the page, for example
     * with a `CFooter` that has the app's links and details.
     */
    footer?: () => unknown;
  }>();
</script>

<template>
  <CCoverPage
    class="c-sign-in-page"
    :breakpoint="breakpoint"
    mobile-waves="bottom"
  >
    <template
      v-if="$slots.brand"
      #brand
    >
      <slot name="brand"></slot>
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

    <div class="c-sign-in-page__body">
      <CCard
        class="c-sign-in-page__card"
        flush
      >
        <div class="c-sign-in-page__halves">
          <div class="c-sign-in-page__brand">
            <slot name="logo">
              <CLogo />
            </slot>
          </div>

          <div class="c-sign-in-page__form">
            <div
              v-if="title || description"
              class="c-sign-in-page__head"
            >
              <CTitle
                v-if="title"
                :level="1"
                :size="4"
                >{{ title }}</CTitle
              >
              <CText
                v-if="description"
                tag="p"
                tone="muted"
                >{{ description }}</CText
              >
            </div>

            <slot></slot>
          </div>
        </div>
      </CCard>
    </div>

    <template
      v-if="$slots.footer"
      #footer
    >
      <slot name="footer"></slot>
    </template>
  </CCoverPage>
</template>

<style scoped>
  /* The card in the middle of the cover page's body. */
  .c-sign-in-page__body {
    display: grid;
    place-items: center;
    padding: var(--space-8) 0;
    container: c-sign-in-page / inline-size;
  }

  .c-sign-in-page__card {
    --card-surface: var(--sign-in-card-bg);
    --card-shadow: var(--sign-in-card-shadow);

    width: 100%;
    max-width: var(--sign-in-card-w);
  }

  .c-sign-in-page__halves {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    min-height: var(--sign-in-card-min-h);
  }

  /* The brand half carries the colour; the kit's parts put in it (the
     logo, a title, a text) take its colours, and a display title its size,
     measured on the half's width. */
  .c-sign-in-page__brand {
    --logo-clyso-only-h: var(--sign-in-logo-h);
    --logo-clyso-only-fg: var(--sign-in-brand-fg);
    --logo-clyso-fg: var(--sign-in-brand-fg);
    --logo-product-fg: var(--sign-in-brand-fg);
    --logo-rule: var(--sign-in-brand-fg);
    --title-fg: var(--sign-in-brand-fg);
    --title-display-size: var(--sign-in-product-size);
    --text-fg: var(--sign-in-brand-accent);

    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    align-items: flex-start;
    justify-content: center;
    min-width: 0;
    padding: var(--space-9) var(--space-8);
    color: var(--sign-in-brand-fg);
    background: var(--sign-in-brand-bg);
    border-inline-end: var(--sign-in-brand-rule);
    container-type: inline-size;
  }

  .c-sign-in-page__form {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    justify-content: center;
    min-width: 0;
    padding: var(--space-9) var(--space-8);
  }

  .c-sign-in-page__head {
    --title-fg: var(--sign-in-title-fg);

    display: grid;
    gap: var(--space-1);
    margin-bottom: var(--space-2);
    text-align: center;
  }

  /* A narrow page: the halves stack, the brand on top. */
  @container c-sign-in-page (max-width: 640px) {
    .c-sign-in-page__halves {
      grid-template-columns: minmax(0, 1fr);
      min-height: 0;
    }

    .c-sign-in-page__brand {
      --logo-clyso-only-h: var(--sign-in-logo-h-narrow);
      --title-display-size: var(--sign-in-product-size-narrow);

      padding: var(--space-6);
      border-inline-end: 0;
      border-bottom: var(--sign-in-brand-rule-stacked);
    }

    .c-sign-in-page__form {
      padding: var(--space-6);
    }
  }

  @media (forced-colors: active) {
    .c-sign-in-page__brand {
      border-color: CanvasText;
    }
  }
</style>
