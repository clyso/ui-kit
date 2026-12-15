# Eine Seite aufbauen

Eine Seite ist das, was `RouterView` innerhalb der [App-Shell](app-shell.md)
anzeigt. Jede Seite einer CLYSO-Konsole hat dasselbe Gerüst:

```
CPageHeader        Navigationspfad · Titel (das einzige h1) · Status · Beschreibung · Aktionen
Symbolleiste       Suche und Filter links, die eigene Aktion der Liste rechts
Inhalt             eine Tabelle, eine Reihe von Karten, ein Formular, eine Liste von Fakten
CDrawer / CModal   Details und Bestätigung, aus dem Inhalt geöffnet
```

Wählen Sie unten das Rezept, das zur Seite passt, und setzen Sie sie nur aus
Komponenten des Kits zusammen: Aussehen, Abstände, Fokus, Designs und
Smartphone-Layout kommen mit ihnen.

## Eine Listenseite – „Clusters“

Die häufigste Seite: eine Tabelle von Dingen, gefiltert, jede Zeile öffnet ihre
Details.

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

Was die Tabelle selbst erledigt, damit die Seite es nicht muss:
Skeleton-Zeilen während `loading`, das leere Ergebnis („Noch nichts
vorhanden“ oder Ihr `#empty`), „keine Treffer“ während `filtered`, den Fehler
mit „Wiederholen“, das Sortieren, das seitliche Scrollen auf einem schmalen
Bildschirm. Ist die Tabelle die ganze Seite, macht `result-size="lg"` diese
Ergebnisse so groß wie bei einer leeren Seite, mit den Illustrationen.

Die Symbolleiste ist ein `CSpace`: die Suche und die Filter links in einem
eigenen `CSpace`, die eigene Aktion der Liste (hier Refresh) rechts, getrennt
durch `justify="space-between"`; auf einem schmalen Bildschirm bricht die Zeile
um, statt seitlich zu scrollen. Ihre Steuerelemente sind `size="sm"`, damit sie
auf einer Linie liegen: die Suche, die Filter, ein `CSegmented`. Ein
`CColumnPicker` ist von sich aus `sm`.

## Eine Detailseite – „Cluster Frankfurt“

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

- Fakten sind eine `CDescriptionList` (mit `title` und einer Edit-Schaltfläche in
  `#extra`), nie ein selbst gebautes Raster aus Beschriftungen.
- Eine Reihe wichtiger Zahlen sind `CStatCard`s, eine Zahl pro Karte, in einem
  Raster aus Spalten, die die Zeile füllen:
  `grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`
  mit `gap: var(--space-3)`. Ein breiter Bildschirm fasst mehr Karten pro
  Zeile statt breiterer, von links; ein Smartphone zeigt eine pro Zeile, in
  voller Breite. Ein Trend gehört als `CSparkline` in ihr `#chart`.
- Wer etwas zerstört, wird zuerst gefragt, mit dem Namen des Objekts:
  „Cluster Frankfurt entfernen?“. Siehe
  [Vor einer Aktion nachfragen](#vor-einer-aktion-nachfragen).

## Eine Formularseite – „Add cluster“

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
        message:
          'Use lowercase letters, digits and hyphens, up to 63 characters.',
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

- Das Formular ist ein `CForm`: Es verteilt die Abstände der Felder, prüft
  jedes anhand der `rules` unter dem `name` seines `CField` und sendet
  `submit` mit dem Modell nur, wenn jede Prüfung besteht. Seine Schaltflächen gehören
  in `#actions`, in eine Reihe an seinem Ende.
- Jedes Steuerelement steht in einem `CField`: Es besitzt die Beschriftung, den
  Hinweis und den Fehler und verknüpft `for`, `aria-describedby` und
  `aria-invalid`. Eine `required`-Regel setzt das Sternchen hinter die Beschriftung.
  Schreiben Sie nie eigene Beschriftungen oder Fehlertexte unter ein Steuerelement.
- Das Formular prüft beim Absenden und danach jedes Feld erneut, sobald es sich
  ändert; `validate-on="blur"` prüft ein Feld ab dem ersten Verlassen, für ein
  Format, über das man früh Bescheid wissen sollte. Der Fehler nennt die Regel
  und die Lösung (die `message` der Regel: „Muss https:// enthalten“), im Feld,
  nie nur am Ende. Ein Fehler vom Server nach dem Speichern kommt an das Feld:
  `error` von `CField`.
- Bei Erfolg: navigieren oder schließen, und
  `useToast().success('Cluster added')`.

## Eine Konfiguration als Code bearbeitet – „Pool rbd-fast“

Eine Ressource, deren Spezifikation in Git liegt, hier ein Ceph-Pool, wird auf
drei Arten bearbeitet, umgeschaltet über ein `CSegmented`: ein Formular ihrer
Werte, ihr YAML in einem `CCodeEditor` und eine `CDiffView` des YAML gegen das
zuletzt Angewendete. Jede Ansicht folgt den anderen. Ein `CAlert` meldet, wenn
der Cluster nicht mehr das ausführt, was Git enthält, und eine Leiste am Fuß
wendet die Änderung an.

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

- **Angewendet wird das YAML.** Apply schreibt den Text, wie er dasteht, und
  der Diff vergleicht ihn mit dem zuletzt angewendeten Text. Das Formular ist
  eine Ansicht seiner Werte: Eine Änderung im Formular schreibt das YAML neu,
  daher geht ein ins YAML getippter Kommentar mit.
- **Ein YAML, das sich nicht lesen lässt, lässt das Formular in Ruhe.** Das
  Formular behält seine bisherigen Werte, und die Regel des YAML nennt die Zeile
  („Line 4: bad indentation of a mapping entry.“), ab dem ersten Verlassen des
  Editors. Das Kit liefert keinen YAML-Parser mit: Verwenden Sie den der App
  (hier js-yaml).
- **Apply prüft zuerst.** Formular und YAML bleiben eingehängt (`v-show`,
  nicht `v-if`), sodass `CForm` beide prüft; eine Prüfung, die dort
  fehlschlägt, wo sie verborgen ist, zeigt ihre Ansicht und setzt den Cursor
  darauf (`@invalid`).
- **Drift ist der Cluster gegen Git**, Wert für Wert. Bieten Sie beide Auswege
  an: den Cluster auf Git zurücksetzen oder seine Werte behalten; dann werden
  sie zur Bearbeitung, und Apply macht sie zu denen von Git.
- **Die Leiste** öffnet sich über `CCollapseTransition`, solange es etwas
  anzuwenden gibt, und wird auf dem Smartphone über die untere Leiste gehoben
  ([die App-Shell](app-shell.md#eine-haftende-leiste-am-fuß-einer-seite)). Discard ist das Zurücksetzen des Formulars;
  nach Apply macht `reset()` mit den angewendeten Werten diese zu dem, wozu
  Discard zurückkehrt.

## Ein Dashboard – „Overview“

Ein Dashboard kann statt mit dem `CPageHeader` mit einem `CGreetingBanner`
beginnen: Seine Begrüßung ist dann das einzige `h1` der Seite, und die
Steuerelemente des Dashboards (ein Zeitraum, Refresh) stehen in einer Reihe
darunter. Dann ein Raster aus `CStatCard`s (die wenigen Zahlen, auf die es
ankommt, jede mit ihrem `#chart`), dann die Listen, die Aufmerksamkeit
brauchen, als `CDataTable`s oder `CCard`s. Keine Dekoration: Farbe (`color`
an einer Stat-Karte oder einem Tag) nur dort, wo der Zustand des Gemessenen
einen Blick wert ist.

Liniendiagramme desselben Zeitraums geben die `timestamps` ihrer Messwerte an
und teilen sich einen Cursor: dasselbe `group` bei jedem, sodass ein Zeigen
auf 14:00 in einem Diagramm 14:00 in allen zeigt. Ein über ein Diagramm
gezogener Zeitraum kommt über sein `v-model:zoom` zurück; um ihn zum Zeitraum
des Dashboards zu machen, setzen Sie den Zeitraum daraus und übergeben ihn an
das `v-model:zoom` jedes Diagramms.

## Breiten und das Smartphone

Die Komponenten des Kits füllen die Breite, die sie erhalten, und passen sich
ihr an; eine Seite entscheidet nur, wie breit ihre eigenen Spalten sind, mit
den Breiten-Tokens `--page-*`: `--page-form-max-w`, `--page-card-min-w`,
`--page-stat-min-w`, `--page-aside-w`.

- **Ein Formular** ist eine Spalte, so breit wie eine gut lesbare Zeile, nicht
  so breit wie die Seite: `max-width: var(--page-form-max-w)`. Seine Felder
  füllen die Spalte; zwei kurze können sich eine Zeile teilen, auf dem
  Smartphone untereinander.
- **Karten und Diagramme** kommen in ein Raster, das so viele pro Zeile fasst,
  wie Platz ist, jedes mindestens `var(--page-card-min-w)` breit, mit
  `var(--space-4)` Abstand. Ein breiter Bildschirm bekommt mehr davon pro
  Zeile, keine breiteren; ein Smartphone bekommt eines.
- **Smartphone oder nicht** ist `useViewport().isMobile`: unterhalb des
  `breakpoint` von `CLayout` (standardmäßig 768 px), wo die Shell ihr
  Smartphone-Layout annimmt, sodass sich die Seite mit ihr ändert. Verwenden
  Sie es für das, was die Struktur der Seite ändert: eine weggelassene
  Seitenspalte, zwei zu einer zusammengelegte Spalten, eine haftende Leiste,
  die über die untere Leiste gehoben wird ([die App-Shell](app-shell.md#eine-haftende-leiste-am-fuß-einer-seite)).
  `width` daneben liefert die Breite des Fensters für eine eigene Stufe der
  Seite. Nicht `@media (max-width: 767px)`: Das bewegt sich nicht mit
  `breakpoint`, und eine CSS-Variable kann nicht in einer Media Query stehen.
- **Eine eigene Komponente**, die in einer schmalen oder einer breiten Spalte
  stehen kann, fragt ihre eigene Box ab, nicht das Fenster:
  `container-type: inline-size` und `@container`, wie die Komponenten des Kits.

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

## Abschnitte neben der Seite aufgelistet

Eine lange Seite aus Abschnitten (Einstellungen, ein Bericht) listet sie in
einem `CAnchor` rechts auf, wie der Playground auf jeder seiner Seiten. Die
Spalte des Ankers ist schmal (`--page-aside-w`, wie im Playground), haftet
beim Scrollen der Seite und scrollt selbst, wenn die Liste höher als das
Fenster ist. Auf dem Smartphone ist neben der Seite kein Platz: Lassen Sie den
Anker weg und geben Sie der Seite die ganze Breite. Der Playground lässt ihn
außerdem weg, bis das Fenster 1100 px breit ist, wo seine Seiten neben dem
Menü Platz für beides haben; `useViewport().width` liefert eine solche Stufe.
Jede Überschrift, die der Anker nennt, hat diese `id` und `tabindex="-1"`, da
ein Klick den Fokus dorthin bewegt; `offset` ist das `top` der Spalte, sodass
ein Abschnitt auf Höhe des Ankers landet.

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

## Vor einer Aktion nachfragen

Fragen Sie nur vor dem nach, was sich nicht rückgängig machen lässt, und
wählen Sie das Gewicht der Frage danach, was verloren geht:

| Was passiert                                                                                                                                                                          | Nachfragen mit                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Rückgängig zu machen oder ohne Verlust (archivieren, ausblenden, verschieben)                                                                                                         | gar nicht: ausführen und in einem Toast **Rückgängig** anbieten (`actions`) |
| Eine kleine Sache, in einer Zeile gesagt: einen Schlüssel widerrufen, eine gespeicherte Datei löschen, ein Tag entfernen, eine Sitzung beenden                                        | `CPopconfirm` an der Schaltfläche, `danger`                                 |
| Viel endgültig verloren (ein Cluster, ein Bucket mit Daten), Folgen zum Lesen, ein einzutippender Name, eine Option (auch die Daten löschen) oder viele ausgewählte Zeilen auf einmal | `CModal danger`                                                             |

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

Die Frage nennt das Ding, die Schaltfläche ist das Verb („Revoke“, nie „OK“), und
ein `@confirm`, das ein Promise zurückgibt, hält das Panel offen, mit Spinner,
bis der Server antwortet. Eines, das `false` zurückgibt, hält es offen, ohne
etwas zu melden: Die App hat bewusst abgelehnt. Ein Inline-Handler gibt zurück,
was er zuweist, daher hält auch `@confirm="enabled = false"` es offen:
Schreiben Sie einen Block, `@confirm="() => { enabled = false }"`.

## Regeln für jede Seite

- **Ein `h1`**: der Titel des `CPageHeader` oder die Begrüßung eines
  Dashboards, das stattdessen mit einem `CGreetingBanner` beginnt. Überall
  Satzschreibung (im Englischen „Add cluster“, nicht „Add Cluster“). Keine
  Ausrufezeichen.
- **Aktionen**: eine `solid`-Schaltfläche (die Hauptaktion) pro Bereich; Schaltflächen sind
  Verben („Hinzufügen“, „Speichern“, „Entfernen“); die Aktionen einer Seite in
  `CPageHeader #actions`, die eigene Aktion einer Liste rechts in der
  Symbolleiste, Aktionen für ausgewählte Zeilen über der Tabelle
  (deaktiviert, solange nichts ausgewählt ist, die Anzahl auf einem `CBadge`).
- **Zustände gehören den Komponenten**, nie ein Spinner für die ganze Seite.
  Laden ist ihr `loading` (an der Tabelle, einer Karte, einer Stat-Karte,
  einer Beschreibungsliste): ein Skeleton beim ersten Laden; bei einer
  Aktualisierung bleibt das Angezeigte stehen, abgedunkelt unter einem
  Spinner, damit die Seite nicht springt. Ein leerer Zustand sagt, was fehlt
  und wie man das Erste hinzufügt; Fehler sagen, was fehlgeschlagen ist, und
  bieten „Wiederholen“ an.
- **Keine eigene Gestaltung von Teilen des Kits**: keine Farben, Größen oder
  Abstände über den Komponenten. Ihr eigenes Markup dazwischen verwendet die
  Tokens (`var(--space-4)`, `var(--fg-2)`; siehe
  [Designs und Dichte](theming.md)).
- **Props nachschlagen, nie raten**: `llms.txt` listet die Komponenten, und die
  Datei jeder Komponente in `docs/components/` ihre Props, Events, Slots und
  Typen (`COMPONENTS.md` enthält alle auf einmal); der Playground zeigt jede in
  jedem Zustand mit ihrem Code.
