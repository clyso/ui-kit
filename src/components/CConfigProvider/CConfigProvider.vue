<script setup lang="ts">
  import { computed, provide, watch, watchEffect, type Ref } from 'vue';
  import type { Density, Theme } from '../../types/theme';
  import {
    THEME_INJECTION_KEY,
    setTheme,
    useGlobalThemeRef,
  } from '../../composables/useTheme';
  import {
    DENSITY_INJECTION_KEY,
    setDensity,
    useGlobalDensityRef,
  } from '../../composables/useDensity';

  interface Props {
    /**
     * Colour theme. Leave unset to follow the page-wide value, which starts
     * from the stored choice or, absent one, from the system preference.
     */
    theme?: Theme;

    /**
     * Data density. Leave unset to follow the page-wide value.
     */
    density?: Density;

    /**
     * Where the `data-theme` / `data-density` attributes go.
     *
     * `root` — on `<html>`. The normal case: one provider wrapping the app,
     * and teleported content (modals, tooltips, dropdowns) inherits too,
     * because it still lives inside `<html>`.
     *
     * `self` — on this component's own element, and provided to descendants.
     * For a subtree that must differ from the page — a dark panel on a light
     * page — or for a widget embedded in someone else's page where touching
     * `<html>` is not allowed.
     */
    target?: 'root' | 'self';

    /**
     * Element to render when `target="self"`. Ignored for `target="root"`,
     * which renders no wrapper at all.
     */
    as?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    theme: undefined,
    density: undefined,
    target: 'root',
    as: 'div',
  });

  defineSlots<{
    /** The app, or the part of it that takes this theme and density. */
    default?: () => unknown;
  }>();

  const globalTheme = useGlobalThemeRef();
  const globalDensity = useGlobalDensityRef();

  const isScoped = computed(() => props.target === 'self');

  const effectiveTheme = computed<Theme>(
    () => props.theme ?? globalTheme.value,
  );
  const effectiveDensity = computed<Density>(
    () => props.density ?? globalDensity.value,
  );

  // A root provider with an explicit prop is controlled: the prop is the page
  // state, so push it into the global refs. A scoped provider must not — it
  // would drag the whole page along with the subtree.
  watch(
    () => props.theme,
    (theme) => {
      if (theme && !isScoped.value) {
        setTheme(theme);
      }
    },
    { immediate: true },
  );

  watch(
    () => props.density,
    (density) => {
      if (density && !isScoped.value) {
        setDensity(density);
      }
    },
    { immediate: true },
  );

  watchEffect(() => {
    if (isScoped.value || typeof document === 'undefined') {
      return;
    }

    const root = document.documentElement;

    root.dataset.theme = effectiveTheme.value;
    root.dataset.density = effectiveDensity.value;
  });

  // Descendants read these instead of the global refs. Provided in both modes
  // so `useTheme()` inside a root provider is consistent with one inside a
  // scoped provider.
  provide(THEME_INJECTION_KEY, effectiveTheme as Ref<Theme>);
  provide(DENSITY_INJECTION_KEY, effectiveDensity as Ref<Density>);
</script>

<template>
  <component
    :is="as"
    v-if="isScoped"
    :data-theme="effectiveTheme"
    :data-density="effectiveDensity"
  >
    <slot></slot>
  </component>

  <slot v-else></slot>
</template>
