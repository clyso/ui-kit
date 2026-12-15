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
    CSpace,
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

  <CSpace justify="space-between">
    <CSpace>
      <CInput
        v-model="search"
        type="search"
        size="sm"
        placeholder="Search clusters"
        aria-label="Search clusters"
        clearable
      />
      <CSelect
        v-model="city"
        size="sm"
        :options="cities"
        placeholder="All cities"
        aria-label="City"
        clearable
      />
    </CSpace>
    <CButton
      size="sm"
      variant="ghost"
      icon="refresh"
      label="Refresh"
      @click="reload"
    />
  </CSpace>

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

The toolbar is a `CSpace`: the search and the filters in a `CSpace` of their
own at the left, the list's own action (here Refresh) at the right, split by
`justify="space-between"`; on a narrow screen the row wraps instead of
scrolling sideways. Its controls are `size="sm"`, so they line up: the
search, the filters, a `CSegmented`. A `CColumnPicker` is `sm` by itself.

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
- A row of numbers that matter is `CStatCard`s, one number each, in a grid
  of columns that fill the row:
  `grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`
  with `gap: var(--space-3)`. A wide screen fits more cards a row rather
  than wider ones, from the left; a phone shows one a row, full width. A
  trend goes in its `#chart` as a `CSparkline`.
- Destroying something asks first, naming the object: "Remove cluster
  Frankfurt?". See [Asking before an action](#asking-before-an-action).

## A form page — "Add cluster"

```vue
<script setup lang="ts">
  import {
    CButton,
    CField,
    CForm,
    CInput,
    CSelect,
    useToast,
    type FormRules,
  } from '@clyso/ui-kit';
  import { reactive, ref } from 'vue';
  import { useRouter } from 'vue-router';

  interface NewCluster {
    name: string;
    city: string | null;
  }

  const model = reactive<NewCluster>({ name: '', city: null });
  const rules: FormRules<NewCluster> = {
    name: [
      { required: true },
      {
        pattern: /^[a-z0-9-]{1,63}$/,
        message: 'Use lowercase letters, digits and hyphens, up to 63 characters.',
      },
    ],
    city: { required: true },
  };

  const cities = [
    { value: 'Frankfurt', label: 'Frankfurt' },
    { value: 'Stockholm', label: 'Stockholm' },
  ];

  const router = useRouter();
  const toast = useToast();
  const saving = ref(false);

  async function save(cluster: NewCluster): Promise<void> {
    saving.value = true;
    await api.addCluster(cluster);
    saving.value = false;
    toast.success('Cluster added');
    await router.push('/clusters');
  }
</script>

<template>
  <CForm
    :model="model"
    :rules="rules"
    :disabled="saving"
    @submit="save"
  >
    <CField
      name="name"
      label="Name"
      hint="Lowercase, hyphens, max 63 characters."
    >
      <CInput v-model="model.name" />
    </CField>
    <CField
      name="city"
      label="City"
    >
      <CSelect
        v-model="model.city"
        :options="cities"
        placeholder="Choose a city"
      />
    </CField>
    <template #actions>
      <CButton
        type="submit"
        variant="solid"
        :loading="saving"
        >Add cluster</CButton
      >
    </template>
  </CForm>
</template>
```

- The form is a `CForm`: it spaces the fields, checks each by the `rules`
  under its `CField`'s `name`, and sends `submit` with the model only when
  every check passes. Its buttons go in `#actions`, in a row at its end.
- Every control sits in a `CField`: it owns the label, the hint and the error,
  and wires `for`, `aria-describedby` and `aria-invalid`. A `required` rule
  puts the asterisk after the label. Never write your own label or error
  text under a control.
- The form checks on submit, then each field again as it changes;
  `validate-on="blur"` checks a field from the first time it is left, for a
  format worth hearing about early. The error names the rule and the fix
  (the rule's `message`: "Must include https://"), in the field, never only
  at the bottom. An error from the server after the save goes on the field:
  `CField`'s `error`.
- On success: navigate or close, and `useToast().success('Cluster added')`.

## A config edited as code — "Pool rbd-fast"

A resource whose spec lives in Git, a Ceph pool here, is edited three ways,
switched by a `CSegmented`: a form of its values, its YAML in a
`CCodeEditor`, and a `CDiffView` of the YAML against what was applied. Each
follows the others. A `CAlert` says when the cluster no longer runs what Git
holds, and a bar at the foot applies the change.

<!-- live: config-as-code -->

```vue
<script setup lang="ts">
  import {
    computed,
    nextTick,
    reactive,
    ref,
    useTemplateRef,
    watch,
  } from 'vue';
  import { dump, load, YAMLException } from 'js-yaml';
  import {
    CAlert,
    CButton,
    CCodeEditor,
    CCollapseTransition,
    CDiffView,
    CField,
    CForm,
    CInputNumber,
    CSegmented,
    CSelect,
    CSpace,
    CText,
    useToast,
    useViewport,
    type FormErrors,
    type FormRules,
    type SegmentedOption,
  } from '@clyso/ui-kit';

  interface Pool {
    size: number | null;
    min_size: number | null;
    pg_num: number | null;
    crush_rule: string | null;
    compression: { mode: string | null; algorithm: string | null };
  }

  type View = 'form' | 'yaml' | 'diff';

  // The page loads both: the spec as Git holds it, which the cluster was
  // last set to, and the values the cluster reports now.
  const props = defineProps<{ spec: string; live: Pool }>();

  const FILE = 'pools/rbd-fast.yaml';

  // Each value of the spec by its path in the YAML.
  const NUMBERS = ['size', 'min_size', 'pg_num'];
  const NAMES = ['crush_rule', 'compression.mode', 'compression.algorithm'];

  const VIEWS: SegmentedOption<View>[] = [
    { value: 'form', label: 'Form' },
    { value: 'yaml', label: 'YAML' },
    { value: 'diff', label: 'Diff' },
  ];

  const options = (values: string[]) =>
    values.map((value) => ({ value, label: value }));
  const CRUSH_RULES = options(['replicated_rule', 'ssd-hosts', 'hdd-racks']);
  const MODES = options(['none', 'passive', 'aggressive', 'force']);
  const ALGORITHMS = options(['snappy', 'zlib', 'zstd', 'lz4']);

  function at(value: unknown, path: string): unknown {
    return path
      .split('.')
      .reduce<unknown>(
        (step, key) => (step as Record<string, unknown> | null)?.[key],
        value,
      );
  }

  function copy(pool: Pool): Pool {
    return { ...pool, compression: { ...pool.compression } };
  }

  const same = (a: Pool, b: Pool) => JSON.stringify(a) === JSON.stringify(b);

  // The YAML read into a pool, or what is wrong and on which line.
  function readPool(text: string): Pool | string {
    let spec: unknown;

    try {
      spec = load(text);
    } catch (error) {
      if (error instanceof YAMLException) {
        return `Line ${error.mark.line + 1}: ${error.reason}.`;
      }

      throw error;
    }

    for (const path of [...NUMBERS, ...NAMES]) {
      const value = at(spec, path);
      const fits = NUMBERS.includes(path)
        ? Number.isInteger(value)
        : typeof value === 'string';

      if (!fits) {
        const key = new RegExp(`^\\s*${path.split('.').pop()}\\s*:`);
        const line = text.split('\n').findIndex((each) => key.test(each));
        const what = NUMBERS.includes(path) ? 'a whole number' : 'a name';

        return line < 0
          ? `${path} is missing.`
          : `Line ${line + 1}: ${path} is ${what}.`;
      }
    }

    return {
      size: at(spec, 'size') as number,
      min_size: at(spec, 'min_size') as number,
      pg_num: at(spec, 'pg_num') as number,
      crush_rule: at(spec, 'crush_rule') as string,
      compression: {
        mode: at(spec, 'compression.mode') as string,
        algorithm: at(spec, 'compression.algorithm') as string,
      },
    };
  }

  const applied = ref(props.spec);
  const appliedPool = computed(() => readPool(applied.value) as Pool);
  const live = ref(props.live);

  const model = reactive({ pool: copy(appliedPool.value), yaml: props.spec });
  const view = ref<View>('form');

  // While the YAML reads, the form follows it; while it does not, the form
  // keeps its values and the YAML's rule names the line.
  watch(
    () => model.yaml,
    (text) => {
      const pool = readPool(text);

      if (typeof pool !== 'string' && !same(pool, model.pool)) {
        model.pool = pool;
      }
    },
  );

  // A change in the form writes the YAML anew.
  watch(
    () => model.pool,
    (pool) => {
      const written = readPool(model.yaml);

      if (typeof written === 'string' || !same(written, pool)) {
        model.yaml = dump(pool);
      }
    },
    { deep: true },
  );

  const rules: FormRules<typeof model> = {
    'pool.size': { required: true, min: 1, max: 10 },
    'pool.min_size': [
      { required: true, min: 1 },
      {
        validator: (value, { pool }) =>
          !value ||
          !pool.size ||
          value <= pool.size ||
          `At most the size, ${pool.size}.`,
      },
    ],
    'pool.pg_num': [
      { required: true },
      {
        validator: (value) =>
          !value ||
          Number.isInteger(Math.log2(value)) ||
          'A power of two: 64, 128, 256.',
      },
    ],
    'pool.crush_rule': { required: true },
    yaml: {
      validator: (text) => {
        const pool = readPool(text);

        return typeof pool === 'string' ? pool : undefined;
      },
    },
  };

  const pending = computed(() => model.yaml !== applied.value);

  // Where the cluster's values are not Git's.
  const drift = computed(() =>
    [...NUMBERS, ...NAMES]
      .filter((path) => at(live.value, path) !== at(appliedPool.value, path))
      .map((path) => ({
        path,
        git: at(appliedPool.value, path),
        live: at(live.value, path),
      })),
  );

  // Kept while the alert folds away, so it closes whole.
  const shownDrift = ref(drift.value);

  watch(drift, (entries) => {
    if (entries.length) {
      shownDrift.value = entries;
    }
  });

  const form = useTemplateRef('form');
  const fields = useTemplateRef('fields');
  const source = useTemplateRef('source');
  const toast = useToast();
  const { isMobile } = useViewport();
  const applying = ref(false);
  const reconciling = ref(false);

  // A check failed in a view not shown: show it, and put the caret there.
  async function showProblem(errors: FormErrors): Promise<void> {
    view.value = errors.yaml ? 'yaml' : 'form';
    await nextTick();
    (view.value === 'yaml' ? source : fields).value
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }

  async function apply(): Promise<void> {
    applying.value = true;
    await api.applyPool('rbd-fast', model.yaml);
    applied.value = model.yaml;
    live.value = await api.livePool('rbd-fast');
    // What Discard goes back to from now on.
    form.value?.reset({ pool: copy(model.pool), yaml: model.yaml });
    applying.value = false;
    toast.success('Pool rbd-fast applied');
  }

  // The cluster's values become the edit; Apply makes them Git's.
  function keepLive(): void {
    model.pool = copy(live.value);
    view.value = 'diff';
  }

  async function reconcile(): Promise<void> {
    reconciling.value = true;
    await api.reconcilePool('rbd-fast');
    live.value = await api.livePool('rbd-fast');
    reconciling.value = false;
  }
</script>

<template>
  <section class="pool-config">
    <CSpace justify="space-between">
      <CSegmented
        v-model="view"
        :options="VIEWS"
        size="sm"
        aria-label="Edit the pool as"
      />
      <CText
        mono
        size="sm"
        tone="muted"
        >{{ FILE }}</CText
      >
    </CSpace>

    <CAlert
      color="warning"
      :show="drift.length > 0"
      title="The cluster has drifted from Git"
    >
      <ul>
        <li
          v-for="entry in shownDrift"
          :key="entry.path"
        >
          <CText mono>{{ entry.path }}</CText> is {{ entry.live }} on the
          cluster, {{ entry.git }} in Git.
        </li>
      </ul>
      <template #actions>
        <CButton
          size="sm"
          variant="soft"
          :loading="reconciling"
          @click="reconcile"
          >Set it back to Git</CButton
        >
        <CButton
          size="sm"
          variant="ghost"
          :disabled="reconciling"
          @click="keepLive"
          >Keep the cluster’s values</CButton
        >
      </template>
    </CAlert>

    <CForm
      ref="form"
      :model="model"
      :rules="rules"
      validate-on="blur"
      :disabled="applying"
      @submit="apply"
      @invalid="showProblem"
    >
      <div
        v-show="view === 'form'"
        ref="fields"
        class="pool-config__fields"
        :class="{ 'pool-config__fields--phone': isMobile }"
      >
        <CField
          name="pool.size"
          label="Size"
          hint="Copies of each object."
        >
          <CInputNumber
            v-model="model.pool.size"
            :min="1"
            :max="10"
          />
        </CField>
        <CField
          name="pool.min_size"
          label="Min size"
          hint="Fewer copies up, and writes stop."
        >
          <CInputNumber
            v-model="model.pool.min_size"
            :min="1"
            :max="10"
          />
        </CField>
        <CField
          name="pool.pg_num"
          label="Placement groups"
          hint="A power of two."
        >
          <CInputNumber
            v-model="model.pool.pg_num"
            :min="1"
          />
        </CField>
        <CField
          name="pool.crush_rule"
          label="CRUSH rule"
        >
          <CSelect
            v-model="model.pool.crush_rule"
            :options="CRUSH_RULES"
          />
        </CField>
        <CField label="Compression">
          <CSelect
            v-model="model.pool.compression.mode"
            :options="MODES"
          />
        </CField>
        <CField label="Algorithm">
          <CSelect
            v-model="model.pool.compression.algorithm"
            :options="ALGORITHMS"
          />
        </CField>
      </div>

      <div
        v-show="view === 'yaml'"
        ref="source"
      >
        <CField
          name="yaml"
          label="Pool spec"
          hint="YAML, as Git keeps it."
        >
          <CCodeEditor
            v-model="model.yaml"
            :rows="8"
          />
        </CField>
      </div>

      <CDiffView
        v-if="view === 'diff'"
        :before="applied"
        :after="model.yaml"
        language="yaml"
        :title="FILE"
      />

      <CCollapseTransition
        :show="pending"
        class="pool-config__bar"
        :class="{ 'pool-config__bar--phone': isMobile }"
      >
        <CSpace
          gap="3"
          justify="end"
        >
          <CText
            size="sm"
            tone="muted"
            >Not applied</CText
          >
          <CButton type="reset">Discard</CButton>
          <CButton
            type="submit"
            variant="solid"
            :loading="applying"
            >Apply</CButton
          >
        </CSpace>
      </CCollapseTransition>
    </CForm>
  </section>
</template>

<style scoped>
  .pool-config {
    display: grid;
    gap: var(--space-4);
    min-width: 0;
  }

  /* A form's column: two short fields a row, one on a phone. */
  .pool-config__fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--d-stack) var(--space-4);
    max-width: var(--page-form-max-w);
  }

  .pool-config__fields--phone {
    grid-template-columns: minmax(0, 1fr);
  }

  /* The save bar of the app shell's guide. */
  .pool-config__bar {
    position: sticky;
    bottom: 0;
    padding: var(--space-3) 0;
    background: var(--bg);
    border-top: var(--bw-hair) solid var(--border);
  }

  .pool-config__bar--phone {
    bottom: calc(
      var(--layout-bottombar-room) + env(safe-area-inset-bottom, 0px)
    );
  }
</style>
```

- **The YAML is what is applied.** Apply writes the text as it stands, and the
  diff compares it with the text last applied. The form is a view of its
  values: a change in the form writes the YAML anew, so a comment typed into
  the YAML goes with it.
- **A YAML that does not read leaves the form alone.** The form keeps the
  values it had, and the YAML's rule names the line ("Line 4: bad
  indentation of a mapping entry."), from the first time the editor is left.
  The kit ships no YAML parser: use the app's (js-yaml here).
- **Apply checks first.** The form and the YAML stay mounted (`v-show`, not
  `v-if`), so `CForm` checks both; a check that fails where it is hidden
  shows its view and puts the caret on it (`@invalid`).
- **Drift is the cluster against Git**, value by value. Offer both ways out:
  set the cluster back to Git, or keep its values; they become the edit, and
  Apply makes them Git's.
- **The bar** opens through `CCollapseTransition` while there is something to
  apply, and on a phone it is lifted over the bottom bar
  ([the app shell](app-shell.md#a-sticky-bar-at-the-foot-of-a-page)). Discard
  is the form's reset; after Apply, `reset()` with the applied values makes
  them what Discard goes back to.

## A dashboard — "Overview"

A dashboard may open with a `CGreetingBanner` in place of the `CPageHeader`:
its greeting is then the page's one `h1`, and the dashboard's controls (a
time range, Refresh) sit in a row under it. Then a grid of `CStatCard`s (the
few numbers that matter, each with its `#chart`), then the lists that need
attention as `CDataTable`s or `CCard`s. No decoration: colour (`color` on a
stat card or a tag) only where the state of the thing measured is worth
looking at.

Line charts of one period give their readings' `timestamps` and share one
cursor: the same `group` on each, so pointing at 14:00 on one shows 14:00 on
all. A period dragged across a chart comes back through its `v-model:zoom`;
to make it the dashboard's time range, set the range from it and pass the
range to every chart's `v-model:zoom`.

## Widths, and the phone

The kit's components fill the width they are given and fit themselves to it;
a page decides only how wide its own columns are, with the `--page-*` width
tokens: `--page-form-max-w`, `--page-card-min-w`, `--page-stat-min-w`,
`--page-aside-w`.

- **A form** is one column, as wide as a line that is easy to read, not as
  wide as the page: `max-width: var(--page-form-max-w)`. Its fields fill
  the column; two short ones can share a row, one under the other on a
  phone.
- **Cards and charts** go in a grid that fits as many a row as there is room
  for, each at least `var(--page-card-min-w)` wide, `var(--space-4)` apart.
  A wide screen gets more of them a row, not wider ones; a phone gets one.
- **Phone or not** is `useViewport().isMobile`: below `CLayout`'s
  `breakpoint` (768 px by default), where the shell takes its phone layout, so
  the page changes with it. Use it for what changes the page's structure: a
  side column left out, two columns made one, a sticky bar lifted over the
  bottom bar ([the app shell](app-shell.md#a-sticky-bar-at-the-foot-of-a-page)).
  `width`, beside it, gives the window's width for a step of the page's own.
  Not `@media (max-width: 767px)`: it does not move with `breakpoint`, and a
  CSS variable cannot stand in a media query.
- **A component of your own** that may sit in a narrow column or a wide one
  asks its own box, not the window: `container-type: inline-size` and
  `@container`, as the kit's components do.

```vue
<script setup lang="ts">
  import { CField, CForm, CInput, useViewport } from '@clyso/ui-kit';
  import { reactive } from 'vue';

  const form = reactive({ name: '', city: '', zone: '' });
  const { isMobile } = useViewport();
</script>

<template>
  <CForm
    :model="form"
    class="form-column"
  >
    <CField label="Name">
      <CInput v-model="form.name" />
    </CField>
    <div
      class="form-column__pair"
      :class="{ 'form-column__pair--phone': isMobile }"
    >
      <CField label="City">
        <CInput v-model="form.city" />
      </CField>
      <CField label="Zone">
        <CInput v-model="form.zone" />
      </CField>
    </div>
  </CForm>
</template>

<style scoped>
  .form-column {
    max-width: var(--page-form-max-w);
  }

  .form-column__pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-4);
  }

  .form-column__pair--phone {
    grid-template-columns: minmax(0, 1fr);
  }
</style>
```

```css
/* Cards and charts: as many a row as fit, one on a phone. */
.charts {
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(min(100%, var(--page-card-min-w)), 1fr)
  );
  gap: var(--space-4);
}
```

## Sections listed beside the page

A long page of sections (settings, a report) lists them in a `CAnchor` at
its right, as the playground does on each of its pages. The anchor's column
is narrow (`--page-aside-w`, as in the playground), sticks
as the page scrolls, and scrolls on its own when the list is taller than the
window. On a phone there is no room beside the page: leave the anchor out
and give the page the whole width. The playground also leaves it out until
the window is 1100 px wide, where its pages beside the menu have room for
both; `useViewport().width` gives such a step. Each heading the anchor names
has that `id` and `tabindex="-1"`, as a click moves the focus there; `offset`
is the column's `top`, so a section lands level with the anchor.

```vue
<script setup lang="ts">
  import {
    CAnchor,
    CPageHeader,
    CTitle,
    useViewport,
    type AnchorItem,
  } from '@clyso/ui-kit';

  const { isMobile } = useViewport();

  const sections: AnchorItem[] = [
    { id: 'appearance', title: 'Appearance' },
    { id: 'notifications', title: 'Notifications' },
    { id: 'quotas', title: 'Quotas' },
  ];
</script>

<template>
  <CPageHeader title="Settings" />

  <div
    class="with-anchor"
    :class="{ 'with-anchor--phone': isMobile }"
  >
    <div>
      <section
        v-for="section in sections"
        :key="section.id"
      >
        <CTitle
          :id="section.id"
          :level="2"
          tabindex="-1"
          >{{ section.title }}</CTitle
        >
        <!-- the section's fields -->
      </section>
    </div>

    <aside
      v-if="!isMobile"
      class="with-anchor__aside"
    >
      <CAnchor
        :items="sections"
        :offset="24"
      />
    </aside>
  </div>
</template>

<style scoped>
  .with-anchor {
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--page-aside-w);
    gap: var(--space-8);
    align-items: start;
  }

  .with-anchor--phone {
    grid-template-columns: minmax(0, 1fr);
  }

  /* 24 px from the top, as `offset` says. */
  .with-anchor__aside {
    position: sticky;
    top: var(--space-6);
    max-height: calc(100dvh - var(--space-8));
    overflow-y: auto;
  }
</style>
```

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
  description="Scripts that use it stop working at once."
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

- **One `h1`**: the `CPageHeader` title, or the greeting of a dashboard that
  opens with a `CGreetingBanner` instead. Sentence case everywhere: "Add
  cluster", not "Add Cluster". No exclamation marks.
- **Actions**: one `solid` button (the main action) per region; buttons are verbs ("Add",
  "Save", "Remove"); a page's actions in `CPageHeader #actions`, a list's own
  action at the right of the toolbar, actions on selected rows above the table
  (disabled while nothing is selected, the count on a `CBadge`).
- **States are the components'**, never a page spinner. Loading is their
  `loading` (on the table, a card, a stat card, a description list): a
  skeleton for a first load; on a refresh what is shown stays, dimmed under
  a spinner, so the page does not jump. Empty says what is missing and how
  to add the first; errors say what failed and offer Retry.
- **No hand-made styling of kit parts**: no colours, sizes or spacing over
  the components. Your own markup between them uses the tokens
  (`var(--space-4)`, `var(--fg-2)`; see [Themes and density](theming.md)).
- **Look up props, never guess**: `llms.txt` lists the components, and each
  one's file in `docs/components/` its props, events, slots and types
  (`COMPONENTS.md` has them all at once); the playground shows each in every
  state with its code.
