<script setup lang="ts">
  import { computed } from 'vue';
  import type { ButtonHTMLAttributes } from 'vue';
  import { useBound } from '../../helpers/model';
  import { useTheme } from '../../composables/useTheme';
  import { useLocale } from '../../i18n/useLocale';
  import type { IconName } from '../../icons/registry';
  import type { DropdownOption } from '../../types/dropdown';
  import { THEMES, type Theme } from '../../types/theme';
  import CButton from '../CButton/CButton.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';

  // A class, a test id, a listener: for the button the app placed, not for
  // the menu the dropdown teleports.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`ButtonHTMLAttributes`) go to its `<button>` (a
  // `CButton`).
  interface Props extends /* @vue-ignore */ Omit<
    ButtonHTMLAttributes,
    'color' | 'disabled' | 'type'
  > {
    /**
     * Your own names for the themes in the menu, for example
     * `{ hc: 'Contrast' }`. The names you leave out come from the locale.
     */
    labels?: Partial<Record<Theme, string>>;

    /**
     * The button's name for screen readers, read out before the current
     * theme. When left out, the locale's text ("Theme" in English).
     */
    ariaLabel?: string;

    /** The size of the button. Use `md` in a header. */
    size?: 'sm' | 'md';

    /**
     * The current theme (`v-model`), for an app that keeps the theme
     * itself. When unbound, the picker shows the theme in effect where it
     * stands, and a choice changes the theme of the page and is stored as
     * the user's choice. Inside a `CConfigProvider` that sets its own
     * `theme`, bind this to that provider's `theme`.
     */
    modelValue?: Theme;
  }

  const props = withDefaults(defineProps<Props>(), {
    labels: () => ({}),
    ariaLabel: undefined,
    size: 'md',
    modelValue: undefined,
  });

  const emit = defineEmits<{
    'update:modelValue': [value: Theme];
  }>();

  // Bound or not is whether the app passed `modelValue` at all.
  const isBound = useBound();

  const page = useTheme();

  const current = computed<Theme>(() => props.modelValue ?? page.theme.value);

  const ICONS: Record<Theme, IconName> = {
    light: 'sun',
    dark: 'moon',
    hc: 'eye',
  };

  const locale = useLocale();

  const nameOf = (theme: Theme) =>
    props.labels[theme] ?? locale.value.themePicker[theme];

  const label = computed(
    () => props.ariaLabel ?? locale.value.themePicker.label,
  );

  const options = computed<DropdownOption<Theme>[]>(() =>
    THEMES.map((theme) => ({
      key: theme,
      label: nameOf(theme),
      icon: ICONS[theme],
    })),
  );

  function choose(theme: Theme): void {
    if (!isBound()) {
      page.setTheme(theme);
    }

    emit('update:modelValue', theme);
  }
</script>

<template>
  <CDropdown
    :options="options"
    :model-value="current"
    :aria-label="label"
    placement="bottom-end"
    @update:model-value="choose"
  >
    <CButton
      v-bind="$attrs"
      class="c-theme-picker"
      variant="ghost"
      :size="size"
      :icon="ICONS[current]"
      :label="`${label}: ${nameOf(current)}`"
    />
  </CDropdown>
</template>
