# Cómo crear una página

Una página es lo que `RouterView` muestra dentro de la [estructura de la
aplicación](app-shell.md). Todas las páginas de una consola de CLYSO tienen el
mismo esqueleto:

```
CPageHeader        breadcrumbs · title (the one h1) · status · description · actions
toolbar row        search and filters on the left, the list's own action on the right
content            a table, a set of cards, a form, a list of facts
CDrawer / CModal   detail and confirmation, opened from the content
```

Elige abajo la receta que corresponde a tu página y construye solo con
componentes del kit: el aspecto, el espaciado, el foco, los temas y el layout de
teléfono vienen con ellos.

## Una página de lista: “Clusters”

La página más habitual: una tabla de elementos, con filtros, en la que cada fila
abre su detalle.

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

Lo que la tabla hace por sí sola, para que la página no tenga que hacerlo: filas
skeleton mientras dura `loading`, el resultado vacío (“Aún no hay nada aquí” o
tu `#empty`), el aviso de que nada coincide mientras está `filtered`, el error
con Reintentar, la ordenación y el desplazamiento en horizontal en una pantalla
estrecha. Cuando la tabla es toda la página, `result-size="lg"` hace esos
resultados tan grandes como los de una página vacía, con sus ilustraciones.

La barra de herramientas es un `CSpace`: la búsqueda y los filtros van a la
izquierda en su propio `CSpace`, y la acción propia de la lista (aquí, Refresh),
a la derecha; `justify="space-between"` los separa. En una pantalla estrecha, la
fila pasa a la línea siguiente en lugar de desplazarse en horizontal. Sus
controles son `size="sm"`, así que quedan alineados: la búsqueda, los filtros,
un `CSegmented`. Un `CColumnPicker` ya es `sm` por defecto.

## Una página de detalle: “Cluster Frankfurt”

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

- Los datos van en un `CDescriptionList` (con `title` y un botón Edit en
  `#extra`), nunca en una cuadrícula de etiquetas hecha a mano.
- Una fila de cifras importantes se hace con `CStatCard`, una cifra por tarjeta,
  en una cuadrícula de columnas que llenan la fila:
  `grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`
  con `gap: var(--space-3)`. En una pantalla ancha caben más tarjetas por fila,
  no tarjetas más anchas, empezando por la izquierda; un teléfono muestra una
  por fila, a todo el ancho. Una tendencia va en su `#chart` como un
  `CSparkline`.
- Antes de destruir algo se pregunta, nombrando el objeto: “Remove cluster
  Frankfurt?”. Consulta [Preguntar antes de una
  acción](#preguntar-antes-de-una-acción).

## Una página de formulario: “Add cluster”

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

- El formulario es un `CForm`: espacia los campos, comprueba cada uno con las
  `rules` del `name` de su `CField` y emite `submit` con el modelo solo cuando
  todas las comprobaciones pasan. Sus botones van en `#actions`, en una fila al
  final.
- Cada control va dentro de un `CField`: este se encarga de la etiqueta, el
  texto de ayuda y el error, y conecta `for`, `aria-describedby` y
  `aria-invalid`. Una regla `required` pone el asterisco después de la etiqueta.
  Nunca escribas tu propia etiqueta ni tu propio texto de error bajo un control.
- El formulario comprueba al enviar y, después, vuelve a comprobar cada campo
  cuando cambia; `validate-on="blur"` comprueba un campo desde la primera vez
  que se sale de él, para un formato del que conviene avisar pronto. El error
  nombra la regla y cómo corregirlo (el `message` de la regla: “Must include
  https://”), en el propio campo, nunca solo al final. Un error que devuelve el
  servidor después de guardar va en el campo: el `error` del `CField`.
- Si todo va bien: navega o cierra, y llama a
  `useToast().success('Cluster added')`.

## Una configuración editada como código: “Pool rbd-fast”

Un recurso cuya especificación vive en Git, aquí un pool de Ceph, se edita de
tres maneras, que se alternan con un `CSegmented`: un formulario con sus
valores, su YAML en un `CCodeEditor` y un `CDiffView` del YAML frente a lo que
se aplicó. Cada vista sigue a las demás. Un `CAlert` avisa cuando el clúster ya
no ejecuta lo que hay en Git, y una barra al pie aplica el cambio.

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

- **Lo que se aplica es el YAML.** Apply escribe el texto tal como está, y el
  diff lo compara con el último texto aplicado. El formulario es una vista de
  sus valores: un cambio en el formulario vuelve a escribir el YAML, así que un
  comentario escrito en el YAML se pierde con él.
- **Un YAML que no se puede leer no toca el formulario.** El formulario conserva
  los valores que tenía, y la regla del YAML nombra la línea (“Line 4: bad
  indentation of a mapping entry.”) desde la primera vez que se sale del editor.
  El kit no incluye ningún parser de YAML: usa el de la aplicación (aquí,
  js-yaml).
- **Apply comprueba primero.** El formulario y el YAML siguen montados
  (`v-show`, no `v-if`), así que `CForm` comprueba los dos; una comprobación que
  falla donde está oculta muestra su vista y pone el cursor en ella
  (`@invalid`).
- **La deriva es el clúster frente a Git**, valor por valor. Ofrece las dos
  salidas: devolver el clúster a lo que dice Git o conservar sus valores; en ese
  caso se convierten en la edición, y Apply los lleva a Git.
- **La barra** se abre mediante `CCollapseTransition` mientras hay algo que
  aplicar, y en un teléfono sube por encima de la barra inferior ([la estructura
  de la aplicación](app-shell.md#una-barra-fija-al-pie-de-la-página)). Discard
  es el reset del formulario; después de Apply, `reset()` con los valores
  aplicados hace que Discard vuelva a ellos.

## Un dashboard: “Overview”

Un dashboard puede empezar con un `CGreetingBanner` en lugar del `CPageHeader`:
su saludo es entonces el único `h1` de la página, y los controles del dashboard
(un intervalo de tiempo, Refresh) van en una fila debajo. Después viene una
cuadrícula de `CStatCard` (las pocas cifras que importan, cada una con su
`#chart`) y, a continuación, las listas que requieren atención, como
`CDataTable` o `CCard`. Nada de decoración: color (`color` en una stat card o en
un tag) solo donde merece la pena fijarse en el estado de lo que se mide.

Los gráficos de líneas de un mismo periodo dan los `timestamps` de sus valores y
comparten un cursor: el mismo `group` en todos, de modo que al señalar las 14:00
en uno se ven las 14:00 en todos. Un periodo que se arrastra sobre un gráfico
vuelve a través de su `v-model:zoom`; para convertirlo en el intervalo de tiempo
del dashboard, fija el intervalo a partir de él y pásalo al `v-model:zoom` de
cada gráfico.

## Anchos y teléfono

Los componentes del kit ocupan el ancho que se les da y se adaptan a él; una
página solo decide el ancho de sus propias columnas, con los tokens de ancho
`--page-*`: `--page-form-max-w`, `--page-card-min-w`, `--page-stat-min-w`,
`--page-aside-w`.

- **Un formulario** es una sola columna, tan ancha como una línea cómoda de
  leer, no tan ancha como la página: `max-width: var(--page-form-max-w)`. Sus
  campos llenan la columna; dos campos cortos pueden compartir una fila, y en un
  teléfono van uno debajo de otro.
- **Las tarjetas y los gráficos** van en una cuadrícula que coloca por fila
  tantos como quepan, cada uno de al menos `var(--page-card-min-w)` de ancho y
  separados por `var(--space-4)`. En una pantalla ancha caben más por fila, no
  más anchos; en un teléfono, uno.
- **Si es teléfono o no** lo dice `useViewport().isMobile`: por debajo del
  `breakpoint` de `CLayout` (768 px por defecto), donde la estructura de la
  aplicación pasa a su layout de teléfono, así que la página cambia a la vez.
  Úsalo para lo que cambia la estructura de la página: una columna lateral que
  se omite, dos columnas que pasan a ser una, una barra fija que sube por encima
  de la barra inferior ([la estructura de la
  aplicación](app-shell.md#una-barra-fija-al-pie-de-la-página)). `width`, a su
  lado, da el ancho de la ventana para un punto de cambio propio de la página.
  No uses `@media (max-width: 767px)`: no se mueve con `breakpoint`, y una
  variable CSS no puede ir en una media query.
- **Un componente propio** que puede estar en una columna estrecha o en una
  ancha pregunta por su propia caja, no por la ventana:
  `container-type: inline-size` y `@container`, como hacen los componentes del
  kit.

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

## Secciones enumeradas junto a la página

Una página larga con secciones (ajustes, un informe) las enumera en un `CAnchor`
a su derecha, como hace el playground en cada una de sus páginas. La columna del
anchor es estrecha (`--page-aside-w`, como en el playground), se queda fija
mientras la página se desplaza y se desplaza por sí sola cuando la lista es más
alta que la ventana. En un teléfono no hay sitio junto a la página: omite el
anchor y da a la página todo el ancho. El playground también lo omite hasta que
la ventana mide 1100 px, cuando sus páginas junto al menú tienen sitio para
ambos; `useViewport().width` da un punto de cambio así. Cada encabezado que
nombra el anchor tiene ese `id` y `tabindex="-1"`, porque un clic lleva ahí el
foco; `offset` es el `top` de la columna, para que una sección quede a la altura
del anchor.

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

## Preguntar antes de una acción

Pregunta solo antes de lo que no se puede deshacer, y elige el tamaño de la
pregunta según lo que se pierde:

| Qué ocurre                                                                                                                                                                                        | Cómo preguntar                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Se puede deshacer, o no se pierde nada (archivar, ocultar, mover)                                                                                                                                 | no se pregunta: hazlo y ofrece **Deshacer** en un toast (`actions`) |
| Una sola cosa pequeña, que se dice en una línea: revocar una clave, eliminar un archivo guardado, quitar un tag, cerrar una sesión                                                                | `CPopconfirm` en el botón, `danger`                                 |
| Se pierde mucho para siempre (un clúster, un bucket con datos), hay consecuencias que leer, un nombre que escribir, una opción (eliminar también los datos) o muchas filas seleccionadas a la vez | `CModal danger`                                                     |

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

La pregunta nombra el objeto, el botón es el verbo (“Revoke”, nunca “OK”), y un
`@confirm` que devuelve una Promise mantiene el panel abierto, con un spinner,
hasta que responde el servidor. Uno que devuelve `false` lo mantiene abierto sin
informar de nada: la aplicación lo rechazó a propósito. Un handler en línea
devuelve lo que asigna, así que `@confirm="enabled = false"` también lo mantiene
abierto: escribe un bloque, `@confirm="() => { enabled = false }"`.

## Reglas que sigue toda página

- **Un solo `h1`**: el título del `CPageHeader` o, en un dashboard que empieza
  con un `CGreetingBanner`, su saludo. Mayúscula solo en la primera palabra en
  todas partes: “Add cluster”, no “Add Cluster”. Sin signos de exclamación.
- **Acciones**: un botón `solid` (la acción principal) por región; los botones
  son verbos (“Add”, “Save”, “Remove”); las acciones de una página van en
  `CPageHeader #actions`, la acción propia de una lista a la derecha de la barra
  de herramientas, y las acciones sobre filas seleccionadas encima de la tabla
  (desactivadas mientras no hay nada seleccionado, con el recuento en un
  `CBadge`).
- **Los estados son cosa de los componentes**, nunca un spinner de página. La
  carga es su `loading` (en la tabla, una tarjeta, una stat card, una lista de
  descripción): un skeleton en la primera carga; al actualizar, lo que se ve se
  queda, atenuado bajo un spinner, para que la página no salte. Un estado vacío
  dice qué falta y cómo agregar lo primero; un error dice qué falló y ofrece
  Reintentar.
- **Sin estilos hechos a mano sobre las piezas del kit**: ni colores, ni
  tamaños, ni espaciado por encima de los componentes. Tu propio marcado entre
  ellos usa los tokens (`var(--space-4)`, `var(--fg-2)`; consulta [Temas y
  densidad](theming.md)).
- **Consulta las props, nunca las adivines**: `llms.txt` enumera los
  componentes, y el archivo de cada uno en `docs/components/`, sus props,
  eventos, slots y tipos (`COMPONENTS.md` los reúne todos); el playground
  muestra cada uno en todos sus estados con su código.
