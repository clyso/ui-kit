<script setup lang="ts" generic="Row extends object">
  import { computed, watch } from 'vue';
  import type { ButtonHTMLAttributes } from 'vue';
  import type { DropdownOption } from '../../types/dropdown';
  import type { Key } from '../../types/key';
  import type { TableColumn } from '../../types/table';
  import CButton from '../CButton/CButton.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CText from '../CText/CText.vue';
  import { leadColumn } from '../CDataTable/leadColumn';

  // Attributes (an id, a test id, aria-*, a class) go to its button, not
  // to the `CDropdown` around it, whose menu is drawn only while open.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`ButtonHTMLAttributes`), `class` and `style` go to its
  // `<button>` (a `CButton`).
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<
        ButtonHTMLAttributes,
        'color' | 'disabled' | 'type'
      > & {
        /** The button's text, and the menu's heading. */
        label?: string;

        /** The button that shows every column hidden by the user again, as the app first set them. */
        resetText?: string;

        /**
         * The size of the filters beside it. `sm` (30), the default, in a
         * toolbar. `md` follows the density, beside `md` filters; `lg` (44)
         * beside large ones; `touch` (44 or more) where a finger is the input.
         */
        size?: 'sm' | 'md' | 'lg' | 'touch';
      }
    >(),
    {
      label: 'Columns',
      resetText: 'Reset',
      size: 'sm',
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
      v-bind="$attrs"
      class="c-column-picker"
      :size="props.size"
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
