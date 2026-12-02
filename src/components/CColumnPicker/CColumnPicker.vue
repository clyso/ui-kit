<script setup lang="ts" generic="Row extends object">
  import { computed, watch } from 'vue';
  import type { DropdownOption } from '../../types/dropdown';
  import type { Key } from '../../types/key';
  import type { TableColumn } from '../../types/table';
  import CButton from '../CButton/CButton.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CText from '../CText/CText.vue';
  import { leadColumn } from '../CDataTable/leadColumn';

  const props = withDefaults(
    defineProps<{
      /** The button's text, and the menu's heading. */
      label?: string;

      /** The button that shows every column hidden by the user again, as the app first set them. */
      resetText?: string;
    }>(),
    {
      label: 'Columns',
      resetText: 'Reset',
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
    columns.value.filter((column) => column.label && column.type !== 'actions'),
  );

  // The table's lead column names each row: it stays.
  const lockedKey = computed(() => leadColumn(columns.value)?.key);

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
      label: props.resetText,
      icon: 'refresh' as const,
      disabled: !changed.value,
    },
  ]);

  function toggle(key: Key): void {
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
    :aria-label="props.label"
    placement="bottom-end"
    @select="toggle"
  >
    <CButton
      class="c-column-picker"
      size="sm"
    >
      <template #icon>
        <CIcon name="columns" />
      </template>
      {{ props.label }}
    </CButton>

    <template #header>
      <CText
        class="c-column-picker__title"
        eyebrow
        >{{ props.label }}</CText
      >
    </template>
  </CDropdown>
</template>

<style scoped>
  /* A CText eyebrow in the theme's colour. */
  .c-column-picker__title {
    --text-eyebrow-fg: var(--dropdown-meta-fg);
  }
</style>
