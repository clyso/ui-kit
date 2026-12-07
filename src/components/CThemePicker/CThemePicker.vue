<script setup lang="ts">
  import { computed } from 'vue';
  import type { ButtonHTMLAttributes } from 'vue';
  import { useBound } from '../../helpers/model';
  import { useTheme } from '../../composables/useTheme';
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
    /** The names of the themes, as the menu shows them. */
    labels?: Partial<Record<Theme, string>>;

    /** What the button is for, read out before the theme that is on. */
    ariaLabel?: string;

    /** The button's size: `md` in a header. */
    size?: 'sm' | 'md';

    /**
     * The theme, for an app that keeps it (`v-model`). Left unbound, the
     * picker shows the theme in effect where it stands and sets the
     * page's (stored as the user's choice). Inside a `CConfigProvider`
     * that fixes its own `theme`, bind this to that provider's.
     */
    modelValue?: Theme;
  }

  const props = withDefaults(defineProps<Props>(), {
    labels: () => ({}),
    ariaLabel: 'Theme',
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

  const NAMES: Record<Theme, string> = {
    light: 'Light',
    dark: 'Dark',
    hc: 'High contrast',
  };

  const nameOf = (theme: Theme) => props.labels[theme] ?? NAMES[theme];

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
    :aria-label="ariaLabel"
    placement="bottom-end"
    @update:model-value="choose"
  >
    <CButton
      v-bind="$attrs"
      class="c-theme-picker"
      variant="ghost"
      :size="size"
      :icon="ICONS[current]"
      :label="`${ariaLabel}: ${nameOf(current)}`"
    />
  </CDropdown>
</template>
