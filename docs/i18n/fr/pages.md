# Construire une page

Une page est ce que `RouterView` affiche dans le [cadre de
l’application](app-shell.md). Chaque page d’une console CLYSO a la même
ossature :

```
CPageHeader        breadcrumbs · title (the one h1) · status · description · actions
toolbar row        search and filters on the left, the list's own action on the right
content            a table, a set of cards, a form, a list of facts
CDrawer / CModal   detail and confirmation, opened from the content
```

Choisissez ci-dessous la recette qui correspond à la page, puis composez-la
uniquement avec des composants du kit : l’apparence, l’espacement, le focus, les
thèmes et la disposition sur téléphone viennent avec eux.

## Une page de liste — « Clusters »

La page la plus courante : un tableau d’éléments, filtrable, dont chaque ligne
ouvre son détail.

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

Ce que le tableau fait de lui-même, pour que la page n’ait pas à le faire : des
lignes squelettes pendant `loading`, le résultat vide (« Rien pour l’instant »,
ou votre `#empty`), « Aucun résultat pour ces filtres » pendant `filtered`,
l’erreur avec Réessayer, le tri, le défilement horizontal sur un écran étroit.
Quand le tableau occupe toute la page, `result-size="lg"` rend ces résultats
aussi grands que ceux d’une page vide, avec les illustrations.

La barre d’outils est un `CSpace` : la recherche et les filtres dans un `CSpace`
à eux, à gauche, l’action propre à la liste (ici Refresh) à droite, séparés par
`justify="space-between"` ; sur un écran étroit, les éléments passent à la ligne
au lieu de défiler horizontalement. Ses contrôles sont en `size="sm"`, pour
qu’ils s’alignent : la recherche, les filtres, un `CSegmented`. Un
`CColumnPicker` est `sm` de lui-même.

## Une page de détail — « Cluster Frankfurt »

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

- Les informations sont une `CDescriptionList` (avec `title`, et un bouton de
  modification dans `#extra`), jamais une grille de libellés faite à la main.
- Une rangée de chiffres importants, ce sont des `CStatCard`, un chiffre
  chacune, dans une grille de colonnes qui remplissent la rangée :
  `grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`
  avec `gap: var(--space-3)`. Un écran large affiche plus de cartes par rangée
  plutôt que des cartes plus larges, en partant de la gauche ; un téléphone en
  affiche une par rangée, en pleine largeur. Une tendance va dans son `#chart`,
  sous forme de `CSparkline`.
- Détruire quelque chose demande d’abord une confirmation qui nomme l’objet :
  « Supprimer le cluster Frankfurt ? ». Voir [Confirmer avant une
  action](#confirmer-avant-une-action).

## Une page de formulaire — « Ajouter un cluster »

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

- Le formulaire est un `CForm` : il espace les champs, vérifie chacun selon les
  `rules`, sous le `name` de son `CField`, et émet `submit` avec le modèle
  seulement quand toutes les vérifications réussissent. Ses boutons vont dans
  `#actions`, sur une ligne à la fin du formulaire.
- Chaque contrôle se trouve dans un `CField` : il gère le libellé, l’indication
  et l’erreur, et relie `for`, `aria-describedby` et `aria-invalid`. Une règle
  `required` place l’astérisque après le libellé. N’écrivez jamais votre propre
  libellé ni votre propre texte d’erreur sous un contrôle.
- Le formulaire vérifie tout à l’envoi, puis chaque champ à nouveau quand il
  change ; `validate-on="blur"` vérifie un champ dès la première fois qu’on le
  quitte, pour un format qu’il vaut mieux signaler tôt. L’erreur nomme la règle
  et la correction (le `message` de la règle : « Doit contenir https:// »), dans
  le champ, jamais seulement en bas. Une erreur renvoyée par le serveur après
  l’enregistrement va sur le champ : l’`error` de `CField`.
- En cas de succès : naviguez ou fermez, et
  `useToast().success('Cluster added')`.

## Une configuration éditée comme du code — « Pool rbd-fast »

Une ressource dont la spécification vit dans Git, ici un pool Ceph, s’édite de
trois façons, entre lesquelles un `CSegmented` bascule : un formulaire de ses
valeurs, son YAML dans un `CCodeEditor`, et un `CDiffView` du YAML par rapport à
ce qui a été appliqué. Chaque vue suit les autres. Une `CAlert` signale quand le
cluster ne fait plus tourner ce que contient Git, et une barre en bas applique
la modification.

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

- **Le YAML est ce qui est appliqué.** Apply écrit le texte tel quel, et le diff
  le compare au dernier texte appliqué. Le formulaire est une vue de ses
  valeurs : une modification dans le formulaire réécrit le YAML, si bien qu’un
  commentaire saisi dans le YAML disparaît avec elle.
- **Un YAML illisible laisse le formulaire tel quel.** Le formulaire garde les
  valeurs qu’il avait, et la règle du YAML nomme la ligne (« Line 4: bad
  indentation of a mapping entry. »), dès la première fois qu’on quitte
  l’éditeur. Le kit ne fournit pas d’analyseur YAML : utilisez celui de
  l’application (ici js-yaml).
- **Apply vérifie d’abord.** Le formulaire et le YAML restent montés (`v-show`,
  pas `v-if`), si bien que `CForm` vérifie les deux ; une vérification qui
  échoue là où elle est masquée affiche sa vue et y place le curseur
  (`@invalid`).
- **La dérive, c’est le cluster par rapport à Git**, valeur par valeur. Proposez
  les deux issues : remettre le cluster en accord avec Git, ou garder ses
  valeurs ; elles deviennent alors la modification en cours, et Apply en fait
  celles de Git.
- **La barre** s’ouvre par `CCollapseTransition` tant qu’il y a quelque chose à
  appliquer, et sur téléphone elle est remontée au-dessus de la barre du bas
  ([le cadre de l’application](app-shell.md#une-barre-fixe-en-bas-de-page)). Discard est la réinitialisation
  du formulaire ; après Apply, `reset()` avec les valeurs appliquées en fait ce
  vers quoi Discard revient.

## Un tableau de bord — « Vue d’ensemble »

Un tableau de bord peut s’ouvrir sur une `CGreetingBanner` à la place du
`CPageHeader` : son message d’accueil est alors l’unique `h1` de la page, et les
contrôles du tableau de bord (une plage de temps, l’actualisation) se placent
sur une ligne en dessous. Viennent ensuite une grille de `CStatCard` (les
quelques chiffres qui comptent, chacun avec son `#chart`), puis les listes qui
demandent de l’attention, sous forme de `CDataTable` ou de `CCard`. Aucune
décoration : de la couleur (`color` sur une carte de statistique ou un tag) seulement là où
l’état de ce qui est mesuré mérite qu’on s’y arrête.

Les graphiques en courbes d’une même période fournissent les `timestamps` de
leurs mesures et partagent un même curseur : le même `group` sur chacun, si bien
que pointer 14:00 sur l’un affiche 14:00 sur tous. Une période sélectionnée en
faisant glisser le pointeur sur un graphique revient par son `v-model:zoom` ;
pour en faire la plage de temps du tableau de bord, définissez la plage à partir
d’elle et passez cette plage au `v-model:zoom` de chaque graphique.

## Largeurs et téléphone

Les composants du kit remplissent la largeur qui leur est donnée et s’y
adaptent ; une page ne décide que de la largeur de ses propres colonnes, avec
les tokens de largeur `--page-*` : `--page-form-max-w`, `--page-card-min-w`,
`--page-stat-min-w`, `--page-aside-w`.

- **Un formulaire** tient sur une seule colonne, aussi large qu’une ligne facile
  à lire, et non aussi large que la page : `max-width: var(--page-form-max-w)`.
  Ses champs remplissent la colonne ; deux champs courts peuvent partager une
  ligne, l’un sous l’autre sur téléphone.
- **Les cartes et les graphiques** vont dans une grille qui en place autant par
  rangée que la place le permet, chacun d’au moins `var(--page-card-min-w)` de
  large, espacés de `var(--space-4)`. Un écran large en reçoit davantage par
  rangée, et non des plus larges ; un téléphone en reçoit un.
- **Téléphone ou non**, c’est `useViewport().isMobile` : en dessous du
  `breakpoint` de `CLayout` (768 px par défaut), là où le cadre passe à sa
  disposition pour téléphone, si bien que la page change en même temps que lui.
  Utilisez-le pour ce qui change la structure de la page : une colonne latérale
  retirée, deux colonnes réunies en une, une barre fixe remontée au-dessus de la
  barre du bas ([le cadre de l’application](app-shell.md#une-barre-fixe-en-bas-de-page)). `width`, à côté,
  donne la largeur de la fenêtre pour un palier propre à la page. Pas de
  `@media (max-width: 767px)` : il ne suit pas `breakpoint`, et une variable CSS
  ne peut pas figurer dans une media query.
- **Un composant à vous** qui peut se trouver dans une colonne étroite comme
  dans une colonne large interroge sa propre boîte, pas la fenêtre :
  `container-type: inline-size` et `@container`, comme le font les composants du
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

## Sections listées à côté de la page

Une longue page à sections (des paramètres, un rapport) les liste dans un
`CAnchor` à sa droite, comme le fait le bac à sable sur chacune de ses pages. La
colonne de l’ancre est étroite (`--page-aside-w`, comme dans le bac à sable),
reste fixe pendant le défilement de la page, et défile d’elle-même quand la
liste est plus haute que la fenêtre. Sur téléphone, il n’y a pas de place à côté
de la page : retirez l’ancre et donnez toute la largeur à la page. Le bac à sable
la retire aussi tant que la fenêtre ne fait pas 1100 px de large, largeur à
partir de laquelle ses pages, à côté du menu, ont de la place pour les deux ;
`useViewport().width` fournit ce genre de palier. Chaque titre que l’ancre nomme
porte cet `id` et `tabindex="-1"`, car un clic y déplace le focus ; `offset` est
le `top` de la colonne, pour qu’une section arrive au niveau de l’ancre.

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

## Confirmer avant une action

Ne demandez confirmation qu’avant ce qui est irréversible, et choisissez
l’ampleur de la question selon ce qui est perdu :

| Ce qui se passe                                                                                                                                                                                                  | Demander avec                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Annulable, ou rien n’est perdu (archiver, masquer, déplacer)                                                                                                                                                     | rien : faites-le, et proposez **Annuler** dans un toast (`actions`) |
| Une petite chose, dite en une ligne : révoquer une clé, supprimer un fichier stocké, retirer un tag, mettre fin à une session                                                                                    | `CPopconfirm` sur le bouton, `danger`                               |
| Une perte importante et définitive (un cluster, un bucket avec des données), des conséquences à lire, un nom à saisir, une option (supprimer aussi les données), ou de nombreuses lignes sélectionnées à la fois | `CModal danger`                                                     |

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

La question nomme l’objet, le bouton est le verbe (« Révoquer », jamais « OK »),
et un `@confirm` qui renvoie une Promise garde le panneau ouvert, avec un
indicateur de chargement, jusqu’à la réponse du serveur. Un `@confirm` qui
renvoie `false` le garde ouvert sans rien signaler : l’application a refusé
volontairement. Un gestionnaire inline renvoie ce qu’il affecte, donc
`@confirm="enabled = false"` le garde ouvert lui aussi : écrivez un bloc,
`@confirm="() => { enabled = false }"`.

## Règles que suit chaque page

- **Un seul `h1`** : le titre du `CPageHeader`, ou le message d’accueil d’un
  tableau de bord qui s’ouvre sur une `CGreetingBanner` à la place. Une
  majuscule au premier mot seulement, partout : « Ajouter un cluster », pas
  « Ajouter Un Cluster ». Pas de points d’exclamation.
- **Actions** : un seul bouton `solid` (l’action principale) par zone ; les
  boutons sont des verbes (« Ajouter », « Enregistrer », « Supprimer ») ; les
  actions d’une page dans `CPageHeader #actions`, l’action propre à une liste à
  droite de la barre d’outils, les actions sur les lignes sélectionnées
  au-dessus du tableau (désactivées tant que rien n’est sélectionné, le nombre
  dans un `CBadge`).
- **Les états appartiennent aux composants**, jamais d’indicateur de chargement
  pour toute la page. Le chargement, c’est leur `loading` (sur le tableau, une
  carte, une carte de statistique, une liste de descriptions) : un squelette pour un
  premier chargement ; lors d’une actualisation, ce qui est affiché reste,
  estompé sous un indicateur de chargement, pour que la page ne saute pas.
  L’état vide dit ce qui manque et comment ajouter le premier élément ; les
  erreurs disent ce qui a échoué et proposent Réessayer.
- **Aucun style fait main sur les éléments du kit** : pas de couleurs, de
  tailles ni d’espacements par-dessus les composants. Votre propre balisage
  entre eux utilise les tokens (`var(--space-4)`, `var(--fg-2)` ; voir [Thèmes
  et densité](theming.md)).
- **Consultez les props, ne les devinez jamais** : `llms.txt` liste les
  composants, et le fichier de chacun dans `docs/components/` ses props, ses
  événements, ses slots et ses types (`COMPONENTS.md` les réunit tous) ; le
  bac à sable montre chacun dans chaque état, avec son code.
