# Building a page

A page is what `RouterView` shows inside the [app shell](app-shell.md). Every
page of a CLYSO console has the same spine:

```
CPageHeader        breadcrumbs · title (the one h1) · status · description · actions
toolbar row        search and filters on the left, the list's own action on the right
content            a table, a set of cards, a form, a list of facts
CDrawer / CModal   detail and confirmation, opened from the content
```

Pick the recipe below that matches the page, then compose only kit components:
the look, spacing, focus, themes and phone layout come with them.

## A list page — "Clusters"

The most common page: a table of things, filtered, each row opening its detail.

```vue
<script setup lang="ts">
  import {
    CButton,
    CDataTable,
    CDescriptionItem,
    CDescriptionList,
    CDrawer,
    CInput,
    CPageHeader,
    CSelect,
    CTag,
    type TableColumn,
  } from '@clyso/ui-kit';
  import { computed, ref } from 'vue';

  interface Cluster {
    id: string;
    name: string;
    city: string;
    status: 'healthy' | 'degraded';
    rawTb: number;
  }

  // Your data layer: rows, whether they are loading, the error, a reload.
  const { rows, loading, error, reload } = useClusters();

  const cities = [
    { value: 'Frankfurt', label: 'Frankfurt' },
    { value: 'Stockholm', label: 'Stockholm' },
  ];

  const search = ref('');
  const city = ref<string | null>(null);
  const shown = computed(() =>
    rows.value.filter(
      (row) =>
        row.name.toLowerCase().includes(search.value.toLowerCase()) &&
        (!city.value || row.city === city.value),
    ),
  );

  const columns: TableColumn<Cluster>[] = [
    { key: 'name', label: 'Cluster', sortable: true },
    { key: 'status', label: 'Status' },
    { key: 'city', label: 'City', sortable: true },
    {
      key: 'rawTb',
      label: 'Raw',
      type: 'number',
      align: 'right',
      format: (v) => `${v} TB`,
    },
  ];

  const opened = ref<Cluster | null>(null);
</script>

<template>
  <CPageHeader
    title="Clusters"
    description="Every Ceph cluster this console manages."
  >
    <template #actions>
      <CButton
        variant="solid"
        icon="add"
        to="/clusters/new"
        >Add cluster</CButton
      >
    </template>
  </CPageHeader>

  <div class="toolbar">
    <CInput
      v-model="search"
      type="search"
      placeholder="Search clusters"
      aria-label="Search clusters"
      clearable
    />
    <CSelect
      v-model="city"
      :options="cities"
      placeholder="All cities"
      aria-label="City"
      clearable
    />
  </div>

  <CDataTable
    :columns="columns"
    :data="shown"
    row-key="id"
    aria-label="Clusters"
    clickable
    :loading="loading"
    :error="error"
    :filtered="!!search || !!city"
    @retry="reload"
    @row-click="(row) => (opened = row)"
  >
    <template #cell-status="{ row }">
      <CTag
        :color="row.status === 'healthy' ? 'success' : 'warning'"
        dot
        >{{ row.status }}</CTag
      >
    </template>
  </CDataTable>

  <CDrawer
    :show="!!opened"
    :title="opened?.name"
    eyebrow="Cluster"
    @update:show="(open) => !open && (opened = null)"
  >
    <CDescriptionList
      v-if="opened"
      title="Overview"
    >
      <CDescriptionItem label="City">{{ opened.city }}</CDescriptionItem>
      <CDescriptionItem label="Raw capacity"
        >{{ opened.rawTb }} TB</CDescriptionItem
      >
    </CDescriptionList>
  </CDrawer>
</template>
```

What the table does by itself, so the page does not: skeleton rows while
`loading`, the empty result ("Nothing here yet", or your `#empty`), "nothing
matches" while `filtered`, the error with Retry, sorting, scrolling sideways on
a narrow screen. When the table is the whole page, `result-size="lg"` makes
those results as big as an empty page, with the illustrations.

## A detail page — "Cluster Frankfurt"

```vue
<CPageHeader
  title="Frankfurt"
  :breadcrumbs="[
    { label: 'Clusters', to: '/clusters' },
    { label: 'Frankfurt' },
  ]"
>
  <template #status><CTag color="success" dot>Healthy</CTag></template>
  <template #actions>
    <CButton icon="edit">Edit</CButton>
    <CButton variant="outline" color="error" icon="trash" @click="confirming = true">Remove</CButton>
  </template>
</CPageHeader>

<CTabs
  v-model="tab"
  :items="[
    { key: 'overview', label: 'Overview' },
    { key: 'pools', label: 'Pools', count: 8 },
  ]"
>
  <!-- the open tab's content -->
</CTabs>
```

- Facts are a `CDescriptionList` (with `title`, and an Edit button in `#extra`),
  never a hand-made grid of labels.
- A row of numbers that matter is `CStatCard`s, one number each, capped at
  300 px and left aligned; a trend goes in its `#chart` as a `CSparkline`.
- Destroying something asks first, naming the object: "Remove cluster
  Frankfurt?". See [Asking before an action](#asking-before-an-action).

## A form page — "Add cluster"

```vue
<form @submit.prevent="save">
  <CField label="Name" hint="Lowercase, hyphens, max 63 characters." :error="errors.name" required>
    <CInput v-model="form.name" />
  </CField>
  <CField label="City" :error="errors.city" required>
    <CSelect v-model="form.city" :options="cities" placeholder="Choose a city" />
  </CField>
  <CButton type="submit" variant="solid" :loading="saving">Add cluster</CButton>
</form>
```

- Every control sits in a `CField`: it owns the label, the hint and the error,
  and wires `for`, `aria-describedby` and `aria-invalid`. Never write your own
  label or error text under a control.
- Validate on submit; format checks on leaving the field. The error names the
  rule and the fix ("Must include https://"), in the field, never only at the
  bottom.
- On success: navigate or close, and `useToast().success('Cluster added')`.

## A dashboard — "Overview"

A grid of `CStatCard`s on top (the few numbers that matter, each with its
`#chart`), then the lists that need attention as `CDataTable`s or `CCard`s.
No decoration: colour (`type` on a card or a tag) only where the state of the
thing measured is worth looking at.

## Asking before an action

Ask only before what cannot be taken back, and pick the size of the question
by what is lost:

| What happens                                                                                                                                              | Ask with                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Undoable, or loses nothing (archive, hide, move)                                                                                                          | nothing: do it, and offer **Undo** in a toast (`actions`) |
| One small thing, said in one line: revoke a key, delete a stored file, remove a tag, end a session                                                        | `CPopconfirm` on the button, `danger`                     |
| Much lost for good (a cluster, a bucket with data), consequences to read, a name to type, an option (also delete the data), or many selected rows at once | `CModal danger`                                           |

```vue
<CPopconfirm
  :title="`Revoke key ${key.id}?`"
  description="Scripts using it stop at once."
  confirm-text="Revoke"
  danger
  @confirm="revoke(key.id)"
>
  <CButton size="sm" variant="outline" color="error">Revoke</CButton>
</CPopconfirm>
```

The question names the thing, the button is the verb ("Revoke", never "OK"),
and a `@confirm` that returns a Promise keeps the panel open, spinning, until
the server answers. One that returns `false` keeps it open with nothing
reported: the app declined on purpose. An inline handler returns what it
assigns, so `@confirm="enabled = false"` keeps it open too: write a block,
`@confirm="() => { enabled = false }"`.

## Rules every page follows

- **One `h1`**: the `CPageHeader` title. Sentence case everywhere: "Add
  cluster", not "Add Cluster". No exclamation marks.
- **Actions**: one `solid` button (the main action) per region; buttons are verbs ("Add",
  "Save", "Remove"); a page's actions in `CPageHeader #actions`, a list's own
  action at the right of the toolbar, actions on selected rows above the table
  (disabled while nothing is selected, the count on a `CBadge`).
- **States are the components'**: loading is a skeleton (`loading` on the
  table, card or description list), never a page spinner; empty says what is
  missing and how to add the first; errors say what failed and offer Retry.
- **No hand-made styling of kit parts**: no colours, sizes or spacing over
  the components. Your own markup between them uses the tokens
  (`var(--space-4)`, `var(--fg-2)`; see [Themes and density](theming.md)).
- **Look up props, never guess**: `llms.txt` lists the components, and each
  one's file in `docs/components/` its props, events, slots and types
  (`COMPONENTS.md` has them all at once); the playground shows each in every
  state with its code.
