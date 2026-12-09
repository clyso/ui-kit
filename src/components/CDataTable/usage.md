**Pages.** A long table takes a `CPagination` in the row under it, the
count on the left. The table holds one page: the app filters the rows,
sorts them and cuts the page, in that order, so the count and the sort
cover every row that matches, not only the page shown.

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

- `total` is the number of rows that match, so the pages and the count
  follow the search.
- `manual-sort`: the table would sort only the page it holds, so the app
  sorts every matching row before the page is cut.
- A new search or sort goes back to page 1. When rows go and the page is
  past the last one, `CPagination` moves to the last page itself.
- With the rows on the server, watch the page, the size, the search and
  the sort, ask the server for that page, and set the table's `loading`
  meanwhile; `total` is the server's count.

**Column widths set by hand.** A column with `resizable: true` has a
handle on the right edge of its heading that sets its width. Bind
`v-model:column-widths` to keep what the user chose.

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

- The handle, at least 24 px wide and centred on the column's edge,
  takes a drag from a mouse, a pen or a finger. Once Tab reaches it, the
  arrow keys move the edge 16 px a press, and Home and End take it to
  the column's narrowest and widest. A screen reader hears "Resize User"
  (`resize-column-label`) and the width in pixels.
- `minWidth` and `maxWidth` bound it; left out, 48 px and the width of
  the table's frame. A column also stops at its heading or its longest word: the
  text holds it.
- `v-model:column-widths` holds pixels by column key and changes as the
  edge moves: debounce a save to a server. A width in it takes the place
  of the column's `width`; `{}` brings back the app's own.
- Leave one column without a width (Buckets here): it takes the room the
  others leave. When every column has one, the spare room is shared
  among them all, and the edge no longer follows the pointer.
- Wider than the room, the table scrolls sideways, its sticky columns in
  place. A column the column picker hides keeps its width for when it
  comes back.

**A context menu on a row.** `row-context-menu` gives a row's commands,
as a `CDropdown`'s `options`; `context-menu-select` says which command
was chosen for which row.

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

- A right-click on the row opens the menu where it was pressed. The
  menu key or Shift + F10 on a control in the row (its link, its
  checkbox, a button) opens it under that control; Esc closes it and
  the focus goes back where it was. The row stays lit while its menu
  is open, and the menu is named after the row (`row-label`).
- The menu acts on the row pressed alone: checked rows stay checked,
  and the right-click does not check it. To act on every checked row,
  read `v-model:checked-row-keys` in your handler.
- An empty list leaves that row the browser's own menu. A field in a
  row keeps it too, for cut, copy and paste.
- A phone has no right-click: Android opens the menu on a long press,
  an iPhone does not. A row with nothing to focus has no key for it
  either. Put the same commands in the row's actions column (a
  `CDropdown` on a ⋮ button), which every device reaches.
- The menu follows its row as the table scrolls, and closes when the row
  goes out of sight, refreshes or leaves the data.

**Thousands of rows.** `virtual-scroll` draws only the rows in sight of
a table with `max-height`, and a few past each edge: 10,000 rows show at
once and scroll smoothly.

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

- It needs `max-height`: without it the table warns and draws every row.
- Every row is taken to be as tall as the first ones drawn. That height
  follows the density, so keep a row to one line: text, a tag, a
  checkbox, small buttons. A row that wraps to two lines throws the
  scroll off.
- Sorting, sticky columns, `loading`, the empty state and the context
  menu work as in any table. The header box checks every row in `data`,
  drawn or not. A screen reader hears the number of rows
  (`aria-rowcount`) and which one it is on (`aria-rowindex`).
- Rows do not open: `#expanded` is left out, with a warning.
- Tab reaches the controls of the rows drawn. To go further, scroll the
  table from its frame (it takes the focus) with the arrows, Page Down
  and End. The row holding the focus stays drawn while the table
  scrolls away from it, and so does the row whose menu is open: the
  focus is never dropped.
- For a list that grows from the server as it scrolls, `has-more` and
  `load-more` work with it too.
