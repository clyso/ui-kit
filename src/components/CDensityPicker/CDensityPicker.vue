<script setup lang="ts">
  import { computed } from 'vue';
  import type { ButtonHTMLAttributes } from 'vue';
  import { useBound } from '../../helpers/model';
  import { useDensity } from '../../composables/useDensity';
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
    /** The names of the densities, as the menu shows them. */
    labels?: Partial<Record<Density, string>>;

    /** What the button is for, read out before the density that is on. */
    ariaLabel?: string;

    /** The button's size: `md` in a header. */
    size?: 'sm' | 'md';

    /**
     * The density, for an app that keeps it (`v-model`). Left unbound, the
     * picker shows the density in effect where it stands and sets the
     * page's (stored as the user's choice). Inside a `CConfigProvider`
     * that fixes its own `density`, bind this to that provider's.
     */
    modelValue?: Density;
  }

  const props = withDefaults(defineProps<Props>(), {
    labels: () => ({}),
    ariaLabel: 'Density',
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

  const NAMES: Record<Density, string> = {
    compact: 'Compact',
    cozy: 'Cozy',
    comfortable: 'Comfortable',
  };

  const nameOf = (density: Density) => props.labels[density] ?? NAMES[density];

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
    :aria-label="ariaLabel"
    placement="bottom-end"
    @update:model-value="choose"
  >
    <CButton
      v-bind="$attrs"
      class="c-density-picker"
      variant="ghost"
      :size="size"
      :label="`${ariaLabel}: ${nameOf(current)}`"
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
