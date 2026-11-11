<script setup lang="ts">
  import { computed, getCurrentInstance } from 'vue';
  import { useDensity } from '../../composables/useDensity';
  import type { DropdownOption } from '../../types/dropdown';
  import { DENSITIES, type Density } from '../../types/theme';
  import CButton from '../CButton/CButton.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';

  // A class, a test id, a listener: for the button the app placed, not for
  // the menu the dropdown teleports.
  defineOptions({ inheritAttrs: false });

  interface Props {
    /** The names of the densities, as the menu shows them. */
    labels?: Partial<Record<Density, string>>;

    /** What the button is for, read out before the density that is on. */
    label?: string;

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
    label: 'Density',
    size: 'md',
    modelValue: undefined,
  });

  const emit = defineEmits<{
    'update:modelValue': [value: Density];
  }>();

  // Bound or not is whether the app passed `modelValue` at all: a bound
  // value may well start out undefined.
  const instance = getCurrentInstance();
  const isBound = (): boolean => {
    const given = instance?.vnode.props ?? {};

    return 'modelValue' in given || 'model-value' in given;
  };

  const page = useDensity();

  const current = computed<Density>(
    () => props.modelValue ?? page.density.value,
  );

  const NAMES: Record<Density, string> = {
    compact: 'Compact',
    cozy: 'Cozy',
    comfortable: 'Comfortable',
  };

  // Each row a long cell and a short one, as solid blocks: low and close
  // for compact, taller for cozy and comfortable. Bare lines read as a
  // menu button.
  type Block = [x: number, y: number, width: number, height: number, r: number];

  const cells = (y: number, height: number, r: number): Block[] => [
    [3, y, 10.5, height, r],
    [16, y, 5, height, r],
  ];

  const ROWS: Record<Density, Block[]> = {
    compact: [3.5, 9.9, 16.3].flatMap((y) => cells(y, 4.2, 1.2)),
    cozy: [4.5, 13.5].flatMap((y) => cells(y, 6, 1.6)),
    comfortable: [3, 13].flatMap((y) => cells(y, 8, 2)),
  };

  const nameOf = (density: Density) => props.labels[density] ?? NAMES[density];

  const options = computed<DropdownOption[]>(() =>
    DENSITIES.map((density) => ({ key: density, label: nameOf(density) })),
  );

  function choose(key: string): void {
    const density = key as Density;

    if (!isBound()) {
      page.setDensity(density);
    }

    emit('update:modelValue', density);
  }
</script>

<template>
  <CDropdown
    :options="options"
    :value="current"
    :label="label"
    placement="bottom-end"
    @update:value="choose"
  >
    <CButton
      v-bind="$attrs"
      class="c-density-picker"
      variant="ghost"
      :size="size"
      :label="`${label}: ${nameOf(current)}`"
    >
      <template #icon>
        <svg
          class="c-density-picker__icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <rect
            v-for="([x, y, width, height, r], index) in ROWS[current]"
            :key="index"
            :x="x"
            :y="y"
            :width="width"
            :height="height"
            :rx="r"
          />
        </svg>
      </template>
    </CButton>

    <template #item="{ option }">
      <span class="c-density-picker__row">
        <svg
          class="c-density-picker__icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <rect
            v-for="([x, y, width, height, r], index) in ROWS[
              option.key as Density
            ]"
            :key="index"
            :x="x"
            :y="y"
            :width="width"
            :height="height"
            :rx="r"
          />
        </svg>
        {{ option.label }}
      </span>
    </template>
  </CDropdown>
</template>

<style scoped>
  .c-density-picker__icon {
    flex: none;
    width: var(--icon-size, var(--ico-md));
    height: var(--icon-size, var(--ico-md));
    fill: currentcolor;
  }

  .c-density-picker__row {
    display: inline-flex;
    gap: var(--dropdown-item-gap);
    align-items: center;
  }

  .c-density-picker__row .c-density-picker__icon {
    width: var(--dropdown-icon);
    height: var(--dropdown-icon);
  }
</style>
