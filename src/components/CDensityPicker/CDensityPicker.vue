<script setup lang="ts">
  import { computed } from 'vue';
  import type { ButtonHTMLAttributes } from 'vue';
  import { useBound } from '../../helpers/model';
  import { useDensity } from '../../composables/useDensity';
  import { useLocale } from '../../i18n/useLocale';
  import type { DropdownOption } from '../../types/dropdown';
  import { DENSITIES, type Density } from '../../types/theme';
  import CButton from '../CButton/CButton.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';
  import CIcon from '../CIcon/CIcon.vue';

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
     * Your own names for the densities in the menu, for example
     * `{ cozy: 'Normal' }`. The names you leave out come from the locale.
     */
    labels?: Partial<Record<Density, string>>;

    /**
     * The button's name for screen readers, read out before the current
     * density. When left out, the locale's text ("Density" in English).
     */
    ariaLabel?: string;

    /** The size of the button. Use `md` in a header. */
    size?: 'sm' | 'md';

    /**
     * The current density (`v-model`), for an app that keeps the density
     * itself. When unbound, the picker shows the density in effect where it
     * stands, and a choice changes the density of the page and is stored as
     * the user's choice. Inside a `CConfigProvider` that sets its own
     * `density`, bind this to that provider's `density`.
     */
    modelValue?: Density;
  }

  const props = withDefaults(defineProps<Props>(), {
    labels: () => ({}),
    ariaLabel: undefined,
    size: 'md',
    modelValue: undefined,
  });

  const emit = defineEmits<{
    'update:modelValue': [value: Density];
  }>();

  // Bound or not is whether the app passed `modelValue` at all.
  const isBound = useBound();

  const page = useDensity();

  const current = computed<Density>(
    () => props.modelValue ?? page.density.value,
  );

  const locale = useLocale();

  const nameOf = (density: Density) =>
    props.labels[density] ?? locale.value.densityPicker[density];

  const label = computed(
    () => props.ariaLabel ?? locale.value.densityPicker.label,
  );

  const options = computed<DropdownOption<Density>[]>(() =>
    DENSITIES.map((density) => ({ key: density, label: nameOf(density) })),
  );

  function choose(density: Density): void {
    if (!isBound()) {
      page.setDensity(density);
    }

    emit('update:modelValue', density);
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
      class="c-density-picker"
      variant="ghost"
      :size="size"
      :label="`${label}: ${nameOf(current)}`"
    >
      <template #icon>
        <CIcon
          class="c-density-picker__icon"
          :name="`density-${current}`"
        />
      </template>
    </CButton>

    <template #item="{ option }">
      <span class="c-density-picker__row">
        <CIcon
          class="c-density-picker__icon"
          :name="`density-${option.key as Density}`"
        />
        {{ option.label }}
      </span>
    </template>
  </CDropdown>
</template>

<style scoped>
  .c-density-picker__row {
    display: inline-flex;
    gap: var(--dropdown-item-gap);
    align-items: center;
  }

  .c-density-picker__row .c-density-picker__icon {
    --icon-size: var(--dropdown-icon);
  }
</style>
