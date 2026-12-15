# Creare una pagina

Una pagina è quello che `RouterView` mostra dentro la
[struttura dell’app](app-shell.md). Ogni pagina di una console CLYSO ha la
stessa ossatura:

```
CPageHeader        breadcrumb · titolo (l'unico h1) · stato · descrizione · azioni
barra strumenti    ricerca e filtri a sinistra, l'azione propria dell'elenco a destra
contenuto          una tabella, un insieme di card, un modulo, un elenco di dati
CDrawer / CModal   dettaglio e conferma, aperti dal contenuto
```

Scegli qui sotto la ricetta adatta alla pagina, poi componi solo componenti del
kit: aspetto, spaziatura, focus, temi e layout per telefono arrivano con loro.

## Una pagina elenco: “Clusters”

La pagina più comune: una tabella di elementi, filtrata, in cui ogni riga apre
il proprio dettaglio.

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

Cosa fa la tabella da sola, così la pagina non deve farlo: righe skeleton
durante il `loading`, il risultato vuoto (“Ancora nessun elemento”, o il tuo
`#empty`), “Nessun risultato con questi filtri” mentre è `filtered`, l’errore
con Riprova, l’ordinamento, lo scorrimento orizzontale su uno schermo stretto.
Quando la tabella è l’intera pagina, `result-size="lg"` rende quei risultati
grandi quanto una pagina vuota, con le illustrazioni.

La barra degli strumenti è un `CSpace`: la ricerca e i filtri in un proprio
`CSpace` a sinistra, l’azione propria dell’elenco (qui Refresh) a destra,
separati da `justify="space-between"`; su uno schermo stretto la riga va a capo
invece di scorrere in orizzontale. I suoi controlli sono `size="sm"`, così
sono allineati: la ricerca, i filtri, un `CSegmented`. Un `CColumnPicker` è
`sm` di suo.

## Una pagina di dettaglio: “Cluster Frankfurt”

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

- I dati sono un `CDescriptionList` (con `title`, e un pulsante di modifica in
  `#extra`), mai una griglia di etichette fatta a mano.
- Una riga di numeri importanti è fatta di `CStatCard`, un numero ciascuna, in
  una griglia di colonne che riempiono la riga:
  `grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`
  con `gap: var(--space-3)`. Uno schermo largo contiene più card per riga
  invece di card più larghe, a partire da sinistra; un telefono ne mostra
  una per riga, a tutta larghezza. Un andamento va nel suo `#chart` come
  `CSparkline`.
- Prima di distruggere qualcosa si chiede conferma, nominando l’oggetto:
  “Rimuovere il cluster Frankfurt?”. Vedi
  [Chiedere prima di un’azione](#chiedere-prima-di-un-azione).

## Una pagina con un modulo: “Add cluster”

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

- Il modulo è un `CForm`: spazia i campi, controlla ciascuno secondo le
  `rules` indicate con il `name` del suo `CField`, e invia `submit` con il
  modello solo quando tutti i controlli passano. I suoi pulsanti vanno in
  `#actions`, in una riga alla fine.
- Ogni controllo sta in un `CField`: gestisce l’etichetta, il suggerimento e
  l’errore, e collega `for`, `aria-describedby` e `aria-invalid`. Una regola
  `required` mette l’asterisco dopo l’etichetta. Non scrivere mai a mano
  un’etichetta o un testo di errore sotto un controllo.
- Il modulo controlla all’invio, poi di nuovo ogni campo quando cambia;
  `validate-on="blur"` controlla un campo dalla prima volta che lo si lascia,
  per un formato che conviene segnalare presto. L’errore indica la regola e
  come correggerla (il `message` della regola: “Deve includere https://”), nel
  campo, mai solo in fondo. Un errore restituito dal server dopo il
  salvataggio va sul campo: l'`error` di `CField`.
- In caso di successo: naviga o chiudi, e
  `useToast().success('Cluster added')`.

## Una configurazione modificata come codice: “Pool rbd-fast”

Una risorsa la cui specifica sta in Git, qui un pool Ceph, si modifica in tre
modi, alternati da un `CSegmented`: un modulo con i suoi valori, il suo YAML in
un `CCodeEditor`, e un `CDiffView` dello YAML rispetto a quello applicato. Ogni
vista segue le altre. Un `CAlert` segnala quando il cluster non esegue più
quello che c’è in Git, e una barra in fondo applica la modifica.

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

- **Lo YAML è ciò che viene applicato.** Apply scrive il testo così com’è, e
  il diff lo confronta con il testo applicato l’ultima volta. Il modulo è una
  vista dei suoi valori: una modifica nel modulo riscrive lo YAML da capo,
  quindi un commento digitato nello YAML va perso.
- **Uno YAML non valido non tocca il modulo.** Il modulo
  mantiene i valori che aveva, e la regola dello YAML indica la riga (“Line 4:
  bad indentation of a mapping entry.”), dalla prima volta che si lascia
  l’editor. Il kit non include un parser YAML: usa quello dell’app (qui
  js-yaml).
- **Apply controlla prima.** Il modulo e lo YAML restano montati (`v-show`,
  non `v-if`), così `CForm` li controlla entrambi; un controllo che fallisce
  in una vista nascosta mostra quella vista e ci porta il cursore
  (`@invalid`).
- **La deriva è il cluster rispetto a Git**, valore per valore. Offri entrambe
  le vie d’uscita: riportare il cluster a Git, o mantenere i suoi valori;
  questi diventano la modifica, e Apply li porta in Git.
- **La barra** si apre tramite `CCollapseTransition` finché c’è qualcosa da
  applicare, e sul telefono viene alzata sopra la barra inferiore
  ([la struttura dell’app](app-shell.md#una-barra-fissa-in-fondo-alla-pagina)). Discard è il reset del modulo; dopo
  Apply, `reset()` con i valori applicati li rende quelli a cui torna
  Discard.

## Una dashboard: “Overview”

Una dashboard può aprirsi con un `CGreetingBanner` al posto del
`CPageHeader`: il suo saluto è allora l’unico `h1` della pagina, e i controlli
della dashboard (un intervallo di tempo, Refresh) stanno in una riga sotto di
esso. Poi una griglia di `CStatCard` (i pochi numeri che contano, ciascuno con
il suo `#chart`), poi gli elenchi che richiedono attenzione come `CDataTable` o
`CCard`. Niente decorazioni: il colore (`color` su una stat card o su un tag)
solo dove lo stato di ciò che si misura merita uno sguardo.

I grafici a linee dello stesso periodo passano i `timestamps` delle loro
rilevazioni e condividono un solo cursore: lo stesso `group` su ognuno, così
passare il mouse sulle 14:00 di uno mostra le 14:00 su tutti. Un periodo selezionato
trascinando su un grafico torna tramite il suo `v-model:zoom`; per farne
l’intervallo di tempo della dashboard, imposta l’intervallo a partire da esso
e passalo al `v-model:zoom` di ogni grafico.

## Larghezze e telefono

I componenti del kit riempiono la larghezza che ricevono e vi si adattano; una
pagina decide solo quanto sono larghe le proprie colonne, con i token di
larghezza `--page-*`: `--page-form-max-w`, `--page-card-min-w`,
`--page-stat-min-w`, `--page-aside-w`.

- **Un modulo** è una colonna sola, larga quanto una riga facile da leggere,
  non quanto la pagina: `max-width: var(--page-form-max-w)`. I suoi campi
  riempiono la colonna; due campi brevi possono condividere una riga, uno
  sotto l’altro sul telefono.
- **Card e grafici** vanno in una griglia che ne mette in una riga quanti ce
  ne stanno, ciascuno largo almeno `var(--page-card-min-w)`, a
  `var(--space-4)` di distanza. Uno schermo largo ne riceve di più per riga,
  non più larghi; un telefono ne riceve uno.
- **Telefono o no** è `useViewport().isMobile`: sotto il `breakpoint` di
  `CLayout` (768 px per impostazione predefinita), dove la struttura passa al
  layout per telefono, così la pagina cambia insieme a essa. Usalo per ciò che
  cambia la struttura della pagina: una colonna laterale tolta, due colonne
  ridotte a una, una barra fissa alzata sopra la barra inferiore
  ([la struttura dell’app](app-shell.md#una-barra-fissa-in-fondo-alla-pagina)). `width`, accanto, fornisce la
  larghezza della finestra per una soglia propria della pagina. Non
  `@media (max-width: 767px)`: non si sposta con `breakpoint`, e una variabile
  CSS non può stare in una media query.
- **Un tuo componente** che può stare in una colonna stretta o in una larga
  interroga il proprio riquadro, non la finestra: `container-type: inline-size`
  e `@container`, come fanno i componenti del kit.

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

## Sezioni elencate accanto alla pagina

Una pagina lunga divisa in sezioni (impostazioni, un report) le elenca in un
`CAnchor` alla sua destra, come fa il playground in ciascuna delle sue pagine.
La colonna dell’ancora è stretta (`--page-aside-w`, come nel playground),
resta fissa mentre la pagina scorre, e scorre per conto suo quando l’elenco è
più alto della finestra. Sul telefono non c’è spazio accanto alla pagina:
togli l’ancora e dai alla pagina tutta la larghezza. Il playground la toglie
anche finché la finestra non è larga 1100 px, dove le sue pagine accanto al
menu hanno spazio per entrambe; `useViewport().width` fornisce una soglia del
genere. Ogni titolo indicato dall’ancora ha quell'`id` e `tabindex="-1"`,
perché un clic vi sposta il focus; `offset` è il `top` della colonna, così una
sezione arriva allineata all’ancora.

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

## Chiedere prima di un’azione

Chiedi solo prima di ciò che non si può annullare, e scegli quanto deve pesare
la domanda in base a ciò che si perde:

| Cosa succede                                                                                                                                                                    | Come chiedere                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Annullabile, o non si perde nulla (archiviare, nascondere, spostare)                                                                                                            | nessuna domanda: fallo, e offri **Annulla** in un toast (`actions`) |
| Una piccola cosa, detta in una riga: revocare una chiave, eliminare un file salvato, rimuovere un tag, terminare una sessione                                                   | `CPopconfirm` sul pulsante, `danger`                                |
| Si perde molto per sempre (un cluster, un bucket con dati), conseguenze da leggere, un nome da digitare, un’opzione (eliminare anche i dati), o molte righe selezionate insieme | `CModal danger`                                                     |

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

La domanda nomina l’oggetto, il pulsante è il verbo (“Revoca”, mai “OK”), e un
`@confirm` che restituisce una Promise tiene aperto il pannello, con lo
spinner, finché il server non risponde. Uno che restituisce `false` lo tiene
aperto senza segnalare nulla: l’app ha rifiutato di proposito. Un handler
inline restituisce ciò che assegna, quindi anche `@confirm="enabled = false"`
lo tiene aperto: scrivi un blocco, `@confirm="() => { enabled = false }"`.

## Regole che ogni pagina segue

- **Un solo `h1`**: il titolo del `CPageHeader`, oppure il saluto di una
  dashboard che si apre invece con un `CGreetingBanner`. Maiuscola solo
  all’inizio, ovunque: “Aggiungi cluster”, non “Aggiungi Cluster”. Niente
  punti esclamativi.
- **Azioni**: un solo pulsante `solid` (l’azione principale) per area; i
  pulsanti sono verbi (“Aggiungi”, “Salva”, “Rimuovi”); le azioni di una
  pagina in `CPageHeader #actions`, l’azione propria di un elenco a destra
  della barra degli strumenti, le azioni sulle righe selezionate sopra la
  tabella (disattivate finché non c’è nulla di selezionato, con il conteggio
  su un `CBadge`).
- **Gli stati sono dei componenti**, mai uno spinner per tutta la pagina. Il
  caricamento è il loro `loading` (sulla tabella, una card, una stat card,
  un elenco di descrizioni): uno skeleton per il primo caricamento; in un
  aggiornamento ciò che è mostrato resta, attenuato sotto uno spinner, così
  la pagina non salta. Lo stato vuoto dice cosa manca e come aggiungere il
  primo elemento; gli errori dicono cosa non è riuscito e offrono Riprova.
- **Nessuno stile fatto a mano sulle parti del kit**: niente colori,
  dimensioni o spaziature sopra i componenti. Il tuo markup tra di essi usa i
  token (`var(--space-4)`, `var(--fg-2)`; vedi [Temi e densità](theming.md)).
- **Cerca le prop, non indovinarle mai**: `llms.txt` elenca i componenti, e il
  file di ciascuno in `docs/components/` le sue prop, i suoi eventi, i suoi
  slot e i suoi tipi (`COMPONENTS.md` li contiene tutti insieme); il
  playground mostra ciascuno in ogni stato con il suo codice.
