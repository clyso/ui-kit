<script setup lang="ts">
  import { computed, resolveComponent, warn } from 'vue';
  import type { RouteTo } from '../../types/route';

  // A row that may lead somewhere: a `RouterLink` for `to` (the app's own
  // pages, no reload), a plain link for `href`, else the `tag` given. The
  // attributes and listeners go on the element drawn.
  defineOptions({ inheritAttrs: false });

  const props = withDefaults(
    defineProps<{
      to?: RouteTo;
      href?: string;
      /** The element when the row leads nowhere. */
      tag?: 'div' | 'button';
    }>(),
    { to: undefined, href: undefined, tag: 'div' },
  );

  const routerLink = computed(() => {
    if (props.to === undefined) {
      return null;
    }

    const resolved = resolveComponent('RouterLink');

    if (typeof resolved === 'string') {
      warn('`to` needs vue-router installed; drawn as a plain link.');

      return null;
    }

    return resolved;
  });

  const plainHref = computed(
    () => props.href ?? (typeof props.to === 'string' ? props.to : undefined),
  );
</script>

<template>
  <component
    :is="routerLink"
    v-if="routerLink"
    v-slot="{ href: target, navigate }"
    :to="to"
    custom
  >
    <a
      v-bind="$attrs"
      :href="target"
      @click="navigate"
      ><slot></slot
    ></a>
  </component>
  <a
    v-else-if="plainHref !== undefined"
    v-bind="$attrs"
    :href="plainHref"
    ><slot></slot
  ></a>
  <component
    :is="tag"
    v-else
    v-bind="$attrs"
    :type="tag === 'button' ? 'button' : undefined"
    ><slot></slot
  ></component>
</template>
