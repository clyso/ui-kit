**Pages.** For a long list, put a `CPagination` in a row under the table,
with the count on the left. The table holds only one page. The app filters
the rows, sorts them and then takes out the page, in that order, so that
the count and the sort cover every matching row, not only the page shown.

```vue
<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import {
    CDataTable,
    CInput,
    CPagination,
    CText,
    type TableColumn,
    type TableSort,
  } from '@clyso/ui-kit';

  interface User {
    id: string;
    name: string;
    buckets: number;
  }

  // Your data layer: every row.
  const { rows } = useUsers();

  const search = ref('');
  const sort = ref<TableSort | null>(null);
  const page = ref(1);
  const pageSize = ref(10);

  const matched = computed(() =>
    rows.value.filter((row) =>
      row.name.toLowerCase().includes(search.value.toLowerCase()),
    ),
  );

  const collator = new Intl.Collator(undefined, { numeric: true });
  const sorted = computed(() => {
    const by = sort.value;

    if (!by) {
      return matched.value;
    }

    const key = by.key as keyof User;
    const direction = by.order === 'asc' ? 1 : -1;

    return [...matched.value].sort(
      (a, b) => collator.compare(String(a[key]), String(b[key])) * direction,
    );
  });

  const shown = computed(() =>
    sorted.value.slice(
      (page.value - 1) * pageSize.value,
      page.value * pageSize.value,
    ),
  );

  // A new search or sort starts at the first page.
  watch([search, sort], () => {
    page.value = 1;
  });

  const columns: TableColumn<User>[] = [
    { key: 'name', label: 'User', sortable: true },
    {
      key: 'buckets',
      label: 'Buckets',
      type: 'number',
      align: 'right',
      sortable: true,
    },
  ];
</script>

<template>
  <div class="toolbar">
    <CInput
      v-model="search"
      type="search"
      size="sm"
      placeholder="Search users"
      aria-label="Search users"
      clearable
    />
  </div>

  <CDataTable
    v-model:sort="sort"
    :columns="columns"
    :data="shown"
    row-key="id"
    aria-label="Users"
    manual-sort
    :filtered="!!search"
  />

  <div class="table-foot">
    <CText
      size="xs"
      tone="muted"
      >{{ matched.length }} users</CText
    >
    <CPagination
      v-model:page="page"
      v-model:page-size="pageSize"
      :total="matched.length"
      :page-sizes="[10, 25, 50]"
      aria-label="User pages"
    />
  </div>
</template>
```

- `total` is the number of matching rows, so the pages and the count
  follow the search.
- Set `manual-sort`. Otherwise the table would sort only the page it
  holds; with it, the app sorts every matching row before it takes out
  the page.
- A new search or a new sort goes back to page 1. When rows are removed
  and the current page is past the last one, `CPagination` moves to the
  last page by itself.
- When the rows are on the server, watch the page, the page size, the
  search and the sort, ask the server for that page, and set the table's
  `loading` while you wait. `total` is then the count the server returns.

**Resizable columns.** A column with `resizable: true` has a handle on
the right edge of its heading that sets its width. Bind
`v-model:column-widths` to keep the widths the user chose.

```vue
<script setup lang="ts">
  import { CDataTable, type TableColumn } from '@clyso/ui-kit';

  interface User {
    id: string;
    name: string;
    email: string;
    buckets: number;
  }

  // Your data layer: every row.
  const { rows } = useUsers();

  // Your settings store: the widths the user left last time, `{}` at first.
  const widths = useSetting<Record<string, number>>('users.columnWidths', {});

  const columns: TableColumn<User>[] = [
    {
      key: 'name',
      label: 'User',
      resizable: true,
      minWidth: 140,
      maxWidth: 360,
    },
    { key: 'email', label: 'Email', resizable: true, minWidth: 160 },
    { key: 'buckets', label: 'Buckets', type: 'number', align: 'right' },
  ];
</script>

<template>
  <CDataTable
    v-model:column-widths="widths"
    :columns="columns"
    :data="rows"
    row-key="id"
    aria-label="Users"
  />
</template>
```

- The handle is at least 24 px wide and centred on the column's edge. It
  can be dragged with a mouse, a pen or a finger. After Tab reaches it,
  each press of an arrow key moves the edge 16 px, and Home and End make
  the column as narrow or as wide as it can be. A screen reader announces
  "Resize User" (the locale's text, or `resize-column-label`) and the
  width in pixels.
- `minWidth` and `maxWidth` limit the width; without them, the limits are
  48 px and the width of the table's frame. A column also stops shrinking
  at the width of its heading or its longest word.
- `v-model:column-widths` holds pixels by column key and changes while
  the edge moves, so debounce a save to a server. A width in it replaces
  the column's `width`; `{}` restores the widths set by the app.
- Leave one column without a width (Buckets here), so it takes the room
  the others leave. When every column has a width, the spare room is
  shared among all of them, and the edge no longer follows the pointer.
- When the columns are wider than the room, the table scrolls sideways
  and its sticky columns stay in place. A column hidden with the column
  picker keeps its width for when it comes back.

**A context menu on a row.** `row-context-menu` returns a row's commands,
in the same form as a `CDropdown`'s `options`. `context-menu-select` says
which command was chosen and for which row.

```vue
<script setup lang="ts">
  import {
    CDataTable,
    type DropdownOption,
    type Key,
    type TableColumn,
  } from '@clyso/ui-kit';

  interface Bucket {
    id: string;
    name: string;
    status: 'healthy' | 'offline';
  }

  // Your data layer: every row.
  const { rows } = useBuckets();

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'status', label: 'Status' },
  ];

  function menuOf(bucket: Bucket): DropdownOption[] {
    return [
      { key: 'rename', label: 'Rename', icon: 'edit' },
      {
        key: 'pause',
        label: 'Pause sync',
        icon: 'pause',
        disabled: bucket.status === 'offline',
      },
      { type: 'divider', key: 'divider' },
      { key: 'delete', label: 'Delete', icon: 'trash', danger: true },
    ];
  }

  function run(key: Key, bucket: Bucket) {
    // Rename, pause or delete this one bucket.
  }
</script>

<template>
  <CDataTable
    :columns="columns"
    :data="rows"
    row-key="id"
    :row-label="(row) => row.name"
    :row-context-menu="menuOf"
    aria-label="Buckets"
    @context-menu-select="run"
  />
</template>
```

- A right-click on the row opens the menu where the pointer is. The menu
  key or Shift + F10, pressed on a control in the row (its link, its
  checkbox or a button), opens it under that control. Esc closes it and
  returns the focus to where it was. The row stays highlighted while its
  menu is open, and the menu is named after the row (`row-label`).
- The menu acts only on the row it was opened on. Checked rows stay
  checked, and the right-click does not check the row. To act on every
  checked row, read `v-model:checked-row-keys` in your handler.
- When the function returns an empty list, that row gets the browser's
  own menu. A text field in a row keeps the browser's menu too, for cut,
  copy and paste.
- Phones have no right-click: Android opens the menu on a long press, an
  iPhone does not. A row with nothing to focus cannot open it from the
  keyboard either. So put the same commands in the row's actions column
  too (a `CDropdown` on a ⋮ button), which every device can reach.
- The menu moves with its row as the table scrolls. It closes when the row
  scrolls out of view, refreshes or is removed from the data.

**Thousands of rows.** In a table with `max-height`, `virtual-scroll`
draws only the rows in view and a few beyond each edge, so 10,000 rows
scroll smoothly.

```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import { CDataTable, type TableColumn } from '@clyso/ui-kit';

  interface StoredObject {
    key: string;
    name: string;
    bucket: string;
    sizeGb: number;
  }

  // Your data layer: every object, all at once.
  const { objects } = useObjects();

  const columns: TableColumn<StoredObject>[] = [
    { key: 'name', label: 'Object', sortable: true, sticky: 'start' },
    { key: 'bucket', label: 'Bucket', sortable: true },
    {
      key: 'sizeGb',
      label: 'Size',
      type: 'number',
      align: 'right',
      sortable: true,
    },
  ];

  const checked = ref<(string | number)[]>([]);
</script>

<template>
  <CDataTable
    v-model:checked-row-keys="checked"
    :columns="columns"
    :data="objects"
    row-key="key"
    aria-label="Objects"
    max-height="480px"
    checkable
    virtual-scroll
  />
</template>
```

- It needs `max-height`. Without it, the table logs a warning and draws
  every row.
- Every row is assumed to be as tall as the first ones drawn. That height
  depends on the density, so keep each row to one line: text, a tag, a
  checkbox, small buttons. A row that wraps to two lines makes the
  scrolling jump.
- Sorting, sticky columns, `loading`, the empty view and the context menu
  work as in any table. The header checkbox checks every row in `data`,
  drawn or not. A screen reader announces the number of rows
  (`aria-rowcount`) and which row it is on (`aria-rowindex`).
- Rows cannot expand: the `#expanded` slot is ignored, with a warning.
- Tab reaches the controls of the drawn rows. To go further, focus the
  table's frame and scroll with the arrow keys, Page Down and End. The row
  that holds the focus stays drawn while the table scrolls away from it,
  and so does the row whose menu is open, so the focus is never lost.
- `has-more` and `load-more` also work in such a table, for a list that
  loads more rows from the server as it scrolls.
