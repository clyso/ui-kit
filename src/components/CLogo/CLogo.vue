<script setup lang="ts">
  import { computed, resolveComponent, warn } from 'vue';
  import type { AnchorHTMLAttributes } from 'vue';
  import type { RouteTo } from '../../types/route';
  import ClysoWordmark from './ClysoWordmark.vue';

  // Native attributes (`AnchorHTMLAttributes`) go to its root: an `<a>` with
  // `href` or `to`, else a `<span>`.
  interface Props extends /* @vue-ignore */ Omit<AnchorHTMLAttributes, 'href'> {
    /**
     * The product's short name, in capitals as the design system sets it
     * (`CES`), after the CLYSO wordmark and a rule. Leave it out for the
     * wordmark alone, which then stands larger, in the brand colour.
     */
    product?: string;

    /**
     * Show the CLYSO wordmark. Off, the product's name stands alone. Below
     * 360 px it is dropped anyway, to leave the product room.
     */
    wordmark?: boolean;

    /** Where the lockup leads, usually the app's home: a `RouterLink`. */
    to?: RouteTo;

    /** Like `to`, for an address outside the app. */
    href?: string;

    /**
     * Accessible name of the link. Defaults to the visible text; say where it
     * goes when that is not obvious ("CLYSO, fleet overview").
     */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    product: undefined,
    wordmark: true,
    to: undefined,
    href: undefined,
    ariaLabel: undefined,
  });

  defineSlots<{
    /** The product's 24 px mark, before its name. */
    mark?: () => unknown;
  }>();

  const routerLink = computed(() => {
    if (props.to === undefined) {
      return null;
    }

    const resolved = resolveComponent('RouterLink');

    if (typeof resolved !== 'string') {
      return resolved;
    }

    warn('CLogo: `to` needs vue-router installed; drawn as a plain link.');

    return null;
  });

  const tag = computed(() => {
    if (routerLink.value) {
      return routerLink.value;
    }

    return props.to !== undefined || props.href ? 'a' : 'span';
  });

  const isLink = computed(() => props.to !== undefined || !!props.href);

  // Only the drawn element's own attribute: an `href: undefined` falling
  // through to RouterLink would overwrite the address it computes.
  const linkAttrs = computed(() => {
    if (routerLink.value) {
      return { to: props.to };
    }

    if (typeof props.to === 'string') {
      return { href: props.to };
    }

    return props.href ? { href: props.href } : {};
  });

  const name = computed(() => {
    if (props.ariaLabel) {
      return props.ariaLabel;
    }

    if (!props.product) {
      return 'CLYSO';
    }

    return props.wordmark ? `CLYSO · ${props.product}` : props.product;
  });
</script>

<template>
  <component
    :is="tag"
    class="c-logo"
    :class="{ 'c-logo--clyso-only': !product }"
    v-bind="linkAttrs"
    :aria-label="name"
    :role="isLink ? undefined : 'img'"
  >
    <ClysoWordmark
      v-if="wordmark || !product"
      class="c-logo__clyso"
    />

    <template v-if="product">
      <span
        v-if="wordmark"
        class="c-logo__rule"
        aria-hidden="true"
      ></span>
      <span
        class="c-logo__product"
        aria-hidden="true"
      >
        <span
          v-if="$slots.mark"
          class="c-logo__mark"
        >
          <slot name="mark"></slot>
        </span>
        {{ product }}
      </span>
    </template>
  </component>
</template>

<style scoped>
  .c-logo {
    display: inline-flex;
    flex: none;
    gap: var(--space-3);
    align-items: center;
    color: inherit;
    text-decoration: none;
    border-radius: var(--radius-sm);
  }

  .c-logo:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
  }

  .c-logo__clyso {
    display: block;
    width: auto;
    height: var(--logo-clyso-h);
    fill: var(--logo-clyso-fg);
  }

  .c-logo--clyso-only .c-logo__clyso {
    height: var(--logo-clyso-only-h);
    fill: var(--logo-clyso-only-fg);
  }

  .c-logo__rule {
    flex: none;
    width: var(--bw-hair);
    height: var(--logo-rule-h);
    background: var(--logo-rule);
  }

  .c-logo__product {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    font-family: var(--font-display);
    font-size: var(--logo-product-size);
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    color: var(--logo-product-fg);
  }

  .c-logo__mark {
    display: block;
    flex: none;
    width: var(--logo-mark-size);
    height: var(--logo-mark-size);
  }

  .c-logo__mark > :deep(*) {
    display: block;
    width: 100%;
    height: 100%;
  }

  /* A very narrow phone: the product's name stands alone. */
  @media (max-width: 359px) {
    .c-logo:not(.c-logo--clyso-only) :is(.c-logo__clyso, .c-logo__rule) {
      display: none;
    }
  }

  @media (forced-colors: active) {
    .c-logo__clyso,
    .c-logo--clyso-only .c-logo__clyso {
      fill: CanvasText;
    }
  }
</style>
