<script setup lang="ts" generic="Row extends object">
  import { computed, watch } from 'vue';
  import type { DropdownOption } from '../../types/dropdown';
  import type { TableColumn } from '../../types/table';
  import CButton from '../CButton/CButton.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';

  const props = withDefaults(
    defineProps<{
      /** The button's text, and the menu's heading. */
      label?: string;

      /** The button that shows every column hidden by the user again, as the app first set them. */
      resetLabel?: string;
    }>(),
    {
      label: 'Columns',
      resetLabel: 'Reset',
    },
  );

  /**
   * The table's columns: the picker flips their `hidden`. Pass the same
   * array to the table. A column with no label (the actions) is not
   * listed, and the first listed one that shows, the rows' name, cannot
   * be hidden.
   */
  const columns = defineModel<TableColumn<Row>[]>('columns', {
    required: true,
  });

  // What Reset goes back to: each column as the picker first saw it, so
  // columns that arrive later (loaded) are taken as they come.
  const initial = new Map<string, boolean>();

  watch(
    columns,
    (current) => {
      for (const column of current) {
        if (!initial.has(column.key)) {
          initial.set(column.key, !!column.hidden);
        }
      }
    },
    { immediate: true },
  );

  const RESET_KEY = '__reset';

  const listed = computed(() =>
    columns.value.filter((column) => column.label && column.kind !== 'actions'),
  );

  const lockedKey = computed(
    () => listed.value.find((column) => !column.hidden)?.key,
  );

  const changed = computed(() =>
    columns.value.some(
      (column) => !!column.hidden !== (initial.get(column.key) ?? false),
    ),
  );

  // Reset is the last item, under a divider: a row of the menu, so the
  // arrow keys reach it like the columns.
  const options = computed<DropdownOption[]>(() => [
    ...listed.value.map((column) => ({
      key: column.key,
      label: column.label ?? column.key,
      checked: !column.hidden,
      disabled: column.key === lockedKey.value,
    })),
    { type: 'divider' as const },
    {
      key: RESET_KEY,
      label: props.resetLabel,
      icon: 'refresh' as const,
      disabled: !changed.value,
    },
  ]);

  function toggle(key: string): void {
    if (key === RESET_KEY) {
      reset();

      return;
    }

    columns.value = columns.value.map((column) =>
      column.key === key ? { ...column, hidden: !column.hidden } : column,
    );
  }

  function reset(): void {
    columns.value = columns.value.map((column) => ({
      ...column,
      hidden: initial.get(column.key) ?? false,
    }));
  }
</script>

<template>
  <CDropdown
    :options="options"
    :label="props.label"
    placement="bottom-end"
    @select="toggle"
  >
    <CButton
      class="c-column-picker"
      size="sm"
    >
      <template #icon>
        <!-- The design system's columns glyph, not in its icon sprite yet. -->
        <svg
          class="c-column-picker__icon"
          viewBox="0 0 24 24"
          focusable="false"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="4"
            width="18"
            height="16"
            rx="2"
          />
          <path d="M9 4v16" />
          <path d="M15 4v16" />
        </svg>
      </template>
      {{ props.label }}
    </CButton>

    <template #header>
      <span class="c-column-picker__title">{{ props.label }}</span>
    </template>
  </CDropdown>
</template>

<style scoped>
  .c-column-picker__icon {
    display: inline-block;
    flex: none;
    width: var(--icon-size, var(--ico-md));
    height: var(--icon-size, var(--ico-md));
    fill: none;
    stroke: currentcolor;
    stroke-width: var(--icon-stroke, var(--icon-stroke-default));
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .c-column-picker__title {
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--dropdown-meta-fg);
  }
</style>
