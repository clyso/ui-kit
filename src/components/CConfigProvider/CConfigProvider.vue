<script setup lang="ts">
  import {
    computed,
    inject,
    onBeforeUnmount,
    provide,
    useId,
    watch,
    watchEffect,
    type Ref,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { provideOverlayLayer } from '../../composables/useOverlayLayer';
  import { THEMES, type Density, type Theme } from '../../types/theme';
  import {
    THEME_INJECTION_KEY,
    useGlobalThemeRef,
  } from '../../composables/useTheme';
  import {
    DENSITY_INJECTION_KEY,
    useGlobalDensityRef,
  } from '../../composables/useDensity';
  import type { Locale } from '../../i18n/types';
  import { LOCALE_INJECTION_KEY, usePageLocaleRef } from '../../i18n/useLocale';

  // Native attributes (`HTMLAttributes`) go to its `tag` element, drawn with
  // `target="self"`; with `target="root"` it draws no element and they reach
  // none.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The colour theme: `light`, `dark` or `hc` (high contrast). Leave it
     * unset to follow the theme of the page, which starts from the user's
     * stored choice or, when there is none, from the system setting. A
     * scoped provider (`target="self"`) left unset keeps the theme of the
     * area around it. When set, the theme is applied but not stored as the
     * user's choice.
     */
    theme?: Theme;

    /**
     * The density, which sets the size of controls, rows and spacing:
     * `compact`, `cozy` or `comfortable`. Leave it unset to follow the
     * density of the page, or, for a scoped provider, the density of the
     * area around it.
     */
    density?: Density;
    /**
     * The language of the kit's own words: its button texts, empty states
     * and what a screen reader hears. Pass a locale, such as `de` from
     * `@clyso/ui-kit/i18n/de`, or one of your app's own (made with
     * `extendLocale`). Dates and numbers are written in the language of its
     * `code`. When left unset, the provider uses the language of the area
     * around it; at the root, English, with dates and numbers in the
     * browser's language.
     */
    locale?: Locale;

    /**
     * Where the theme and the density are applied (as the `data-theme` and
     * `data-density` attributes).
     *
     * `root` puts them on `<html>`. This is the normal case: one provider
     * around the whole app. Content teleported out of the app, such as
     * modals, tooltips and dropdowns, follows too, because it is still
     * inside `<html>`. In this mode the provider renders no element of its
     * own, so attributes given to it (`id`, `class`, `aria-*`) go nowhere.
     *
     * `self` puts them on the provider's own element and passes them down
     * to the components inside. Use it for an area that must look different
     * from the page, such as a dark panel on a light page, or for a widget
     * embedded in someone else's page, where you may not change `<html>`.
     */
    target?: 'root' | 'self';

    /**
     * The element the provider renders when `target="self"`. It is ignored
     * when `target="root"`, which renders no element at all.
     */
    tag?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    theme: undefined,
    density: undefined,
    locale: undefined,
    target: 'root',
    tag: 'div',
  });

  defineSlots<{
    /**
     * The app, or the part of it that takes this theme, density and
     * language.
     */
    default?: () => unknown;
  }>();

  const globalTheme = useGlobalThemeRef();
  const globalDensity = useGlobalDensityRef();
  const parentTheme = inject(THEME_INJECTION_KEY, globalTheme);
  const parentDensity = inject(DENSITY_INJECTION_KEY, globalDensity);

  const isScoped = computed(() => props.target === 'self');

  // A scoped provider without a prop keeps what it sits in; a root provider
  // without one follows the page-wide value. A prop on a root provider
  // controls the page without becoming the stored choice.
  const effectiveTheme = computed<Theme>(
    () => props.theme ?? (isScoped.value ? parentTheme : globalTheme).value,
  );
  const effectiveDensity = computed<Density>(
    () =>
      props.density ?? (isScoped.value ? parentDensity : globalDensity).value,
  );

  // The class carries the palette, and the component tokens derived from it,
  // into a subtree: `data-theme` alone is matched only on `:root`. On
  // `<html>` it also outranks the stylesheet's `prefers-contrast` block,
  // which would otherwise override an explicit light or dark choice.
  const themeClass = computed(() => `surface-${effectiveTheme.value}`);

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    const before = {
      theme: root.dataset.theme,
      density: root.dataset.density,
      classes: new Set(root.classList),
    };
    let appliedClass: string | undefined;

    const restoreAttribute = (
      name: 'theme' | 'density',
      value: string | undefined,
    ) => {
      if (value === undefined) {
        delete root.dataset[name];
      } else {
        root.dataset[name] = value;
      }
    };

    // One theme's class at a time on the page: the one a boot script put
    // there before the app ran (themeScript) goes when the theme changes.
    const SURFACES = THEMES.map((theme) => `surface-${theme}`);

    const restoreClasses = () => {
      for (const name of SURFACES) {
        root.classList.toggle(name, before.classes.has(name));
      }
    };

    // A provider switched from the page to its own element gives the page
    // back what it set there.
    watch(isScoped, (scoped) => {
      if (scoped) {
        restoreAttribute('theme', before.theme);
        restoreAttribute('density', before.density);
        restoreClasses();
        appliedClass = undefined;
      }
    });

    watchEffect(() => {
      if (isScoped.value) {
        return;
      }

      root.dataset.theme = effectiveTheme.value;
      root.dataset.density = effectiveDensity.value;

      if (appliedClass !== themeClass.value) {
        appliedClass = themeClass.value;

        for (const name of SURFACES) {
          root.classList.toggle(name, name === appliedClass);
        }
      }
    });

    onBeforeUnmount(() => {
      if (isScoped.value) {
        return;
      }

      restoreAttribute('theme', before.theme);
      restoreAttribute('density', before.density);
      restoreClasses();
    });
  }

  // The locale: a provider without one keeps what it sits in. A root
  // provider's is the page's too, for what renders outside it (a toast
  // shown from a store), and the page gets its own back when it goes.
  const pageLocale = usePageLocaleRef();
  const parentLocale = inject(LOCALE_INJECTION_KEY, pageLocale);
  const effectiveLocale = computed(() => props.locale ?? parentLocale.value);

  if (typeof document !== 'undefined') {
    const pageBefore = pageLocale.value;

    watchEffect(() => {
      if (!isScoped.value && props.locale) {
        pageLocale.value = props.locale;
      }
    });

    onBeforeUnmount(() => {
      if (!isScoped.value && props.locale) {
        pageLocale.value = pageBefore;
      }
    });
  }

  provide(LOCALE_INJECTION_KEY, effectiveLocale);

  // Descendants read these instead of the global refs. Provided in both modes
  // so `useTheme()` inside a root provider is consistent with one inside a
  // scoped provider.
  provide(THEME_INJECTION_KEY, effectiveTheme as Ref<Theme>);
  provide(DENSITY_INJECTION_KEY, effectiveDensity as Ref<Density>);

  // A scoped theme reaches what floats out of it — a select's list, a
  // tooltip, a modal — only if they open inside its element: they are
  // teleported to a layer at its end instead of to the body. A provider
  // switched to `root` has no element: they go back to where they went.
  const layerId = useId();

  provideOverlayLayer(() => (isScoped.value ? layerId : undefined));
</script>

<template>
  <component
    :is="tag"
    v-if="isScoped"
    class="c-config-provider"
    :class="[themeClass, { 'c-config-provider--themed': theme !== undefined }]"
    :data-theme="effectiveTheme"
    :data-density="effectiveDensity"
  >
    <slot></slot>
    <div
      :id="layerId"
      class="c-config-provider__layer"
    ></div>
  </component>

  <slot v-else></slot>
</template>

<style scoped>
  /* The subtree's own ground and ink, or a dark subtree on a light page
     keeps the page's ink on the page's ground. */
  /* A subtree in a theme of its own gets that theme's ground and ink, or a
     dark subtree on a light page keeps the page's ink on the page's ground.
     One that only sets a density keeps the ground it sits on. */
  .c-config-provider--themed {
    color: var(--config-provider-fg);
    background-color: var(--config-provider-bg);
  }

  /* Where what floats out of the subtree opens: no box of its own. */
  .c-config-provider__layer {
    display: contents;
  }
</style>
