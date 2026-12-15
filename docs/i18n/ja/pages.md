# ページの作り方

ページとは、[アプリシェル](app-shell.md)の中で`RouterView`が表示する部分のことです。CLYSOのコンソールのページは、どれも次のような共通の骨組みでできています。

```
CPageHeader        breadcrumbs · title (the one h1) · status · description · actions
toolbar row        search and filters on the left, the list's own action on the right
content            a table, a set of cards, a form, a list of facts
CDrawer / CModal   detail and confirmation, opened from the content
```

以下のレシピから作りたいページに合うものを選び、キットのコンポーネントだけを組み合わせて作ってください。見た目、余白、フォーカス、テーマ、スマートフォン向けのレイアウトは、コンポーネントにすでに備わっています。

## 一覧ページ「Clusters」

最もよくあるページです。項目をテーブルに並べてフィルターで絞り込めるようにし、各行からその項目の詳細を開きます。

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

次のことはテーブルが自分で行うので、ページ側で作る必要はありません。`loading`の間のスケルトン行、空の状態の表示（「まだ何もありません」、または独自の`#empty`）、`filtered`の間の「フィルターに一致する項目はありません」、「再試行」ボタン付きのエラー表示、並べ替え、狭い画面での横スクロールです。テーブルがページ全体を占める場合は、`result-size="lg"`を指定すると、これらの表示が空のページと同じ大きさになり、イラストも付きます。

ツールバーは`CSpace`で作ります。検索とフィルターは左側にまとめて別の`CSpace`に入れ、一覧そのものに対する操作（ここでは「Refresh」）は右側に置いて、`justify="space-between"`で左右に振り分けます。狭い画面では横スクロールにはならず、行が折り返されます。ツールバーのコントロールは`size="sm"`にそろえ、検索、フィルター、`CSegmented`の高さを合わせます。`CColumnPicker`は最初から`sm`です。

## 詳細ページ「Cluster Frankfurt」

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

- 項目と値の一覧は`CDescriptionList`で表示します（`title`を指定し、「Edit」ボタンは`#extra`に置きます）。ラベルを並べたグリッドを自作しないでください。
- 重要な数値を並べる行には`CStatCard`を使い、1枚に1つの数値を表示します。カードは行いっぱいに広がる列のグリッドに並べ、`grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`と`gap: var(--space-3)`を指定します。広い画面ではカードの幅を広げるのではなく、左から詰めて1行に並ぶ枚数を増やします。スマートフォンでは1行に1枚を全幅で表示します。推移を見せたいときは、カードの`#chart`に`CSparkline`を入れます。
- 何かを削除する操作では、先に対象の名前を挙げて確認します（「クラスターFrankfurtを削除しますか？」）。詳しくは[操作の前に確認する](#操作の前に確認する)を参照してください。

## フォームページ「Add cluster」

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

- フォームは`CForm`で作ります。`CForm`はフィールドの間隔を整え、各フィールドを`CField`の`name`に対応する`rules`で検証し、すべての検証に通ったときだけ、モデルを付けて`submit`を発行します。ボタンは`#actions`に入れると、フォームの末尾に横一列で並びます。
- コントロールはすべて`CField`の中に置きます。`CField`がラベル、ヒント、エラーを受け持ち、`for`、`aria-describedby`、`aria-invalid`を設定します。`required`のルールがあると、ラベルの後ろにアスタリスクが付きます。コントロールの下にラベルやエラーのテキストを自分で書かないでください。
- フォームは送信時に検証し、その後は各フィールドを値が変わるたびに検証し直します。早めに知らせたい形式のチェックには`validate-on="blur"`を使うと、フィールドから最初にフォーカスが外れた時点から検証されます。エラーでは、どのルールに反しているかと直し方を伝えます（ルールの`message`。たとえば「https://を含めてください」）。エラーはフォームの下部だけに出すのではなく、必ずそのフィールドに表示します。保存後にサーバーから返されたエラーは、`CField`の`error`でそのフィールドに表示します。
- 成功したら、ページを移動するか画面を閉じて、`useToast().success('Cluster added')`を呼び出します。

## コードとして編集する設定「Pool rbd-fast」

仕様をGitで管理しているリソース（ここではCephのプール）は、`CSegmented`で切り替えられる3つの方法で編集します。値を入力するフォーム、`CCodeEditor`でのYAML、そして適用済みの内容とYAMLを比べる`CDiffView`です。どれかで変更すると、ほかの2つにも反映されます。クラスターで動いている内容がGitの内容と一致しなくなったときは`CAlert`で知らせ、ページ下部のバーから変更を適用します。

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

- **適用されるのはYAMLです。** 「Apply」を押すとテキストがそのまま書き込まれ、差分は最後に適用したテキストと比較されます。フォームはYAMLの値を表示するビューです。フォームで変更するとYAMLが書き直されるため、YAMLに入力したコメントは消えます。
- **YAMLを読み取れない場合、フォームは変わりません。** フォームはそれまでの値を保ち、YAMLのルールが問題の行を示します（「Line 4: bad indentation of a mapping entry.」）。このエラーは、エディターから最初にフォーカスが外れた時点から表示されます。キットにはYAMLパーサーが含まれていないので、アプリ側のもの（ここではjs-yaml）を使ってください。
- **「Apply」はまず検証します。** フォームとYAMLはどちらもマウントしたままにしておく（`v-show`を使い、`v-if`は使わない）ので、`CForm`は両方を検証できます。非表示の側で検証に失敗した場合は、そのビューを表示してキャレットをそこへ移します（`@invalid`）。
- **ドリフトとは、クラスターとGitの値ごとの食い違いです。** 解消の方法は両方とも用意してください。クラスターをGitの内容に戻すか、クラスターの値を残すかです。残した値は編集内容になり、「Apply」を押すとGitの内容になります。
- **バー**は、適用する変更がある間`CCollapseTransition`で開き、スマートフォンではボトムバーの上に持ち上げます（[アプリシェル](app-shell.md#ページ下部に固定するバー)）。「Discard」はフォームのリセットです。「Apply」の後に、適用した値を渡して`reset()`を呼ぶと、以後「Discard」で戻る先がその値になります。

## ダッシュボード「Overview」

ダッシュボードは、`CPageHeader`の代わりに`CGreetingBanner`で始めてもかまいません。その場合はあいさつ文がページで唯一の`h1`になり、ダッシュボードのコントロール（期間、再読み込み）はその下の行に並べます。続いて`CStatCard`のグリッド（重要な数値だけを、それぞれ`#chart`付きで）を置き、その後に対応が必要なリストを`CDataTable`や`CCard`で並べます。装飾は加えません。色（`CStatCard`やタグの`color`）は、測定対象の状態に注目してほしいところにだけ使います。

同じ期間を表す折れ線グラフには、測定値の`timestamps`を渡し、1つのカーソルを共有させます。すべてのグラフに同じ`group`を指定すると、1つのグラフで14:00にポインターを合わせたとき、すべてのグラフで14:00が示されます。グラフ上をドラッグして選んだ期間は、そのグラフの`v-model:zoom`で返ってきます。これをダッシュボードの期間にするには、返ってきた値から期間を設定し、その期間をすべてのグラフの`v-model:zoom`に渡します。

## 幅とスマートフォン

キットのコンポーネントは、与えられた幅いっぱいに広がり、その幅に合わせてレイアウトを調整します。ページが決めるのは自分の列の幅だけで、それには`--page-*`の幅のトークン（`--page-form-max-w`、`--page-card-min-w`、`--page-stat-min-w`、`--page-aside-w`）を使います。

- **フォーム**は1列にし、幅はページいっぱいではなく、読みやすい1行の長さに抑えます（`max-width: var(--page-form-max-w)`）。フィールドは列の幅いっぱいに広げます。短いフィールドなら2つを同じ行に並べてもかまいませんが、スマートフォンでは縦に並べます。
- **カードとグラフ**は、入るだけの数を1行に並べるグリッドに置きます。それぞれの幅は`var(--page-card-min-w)`以上、間隔は`var(--space-4)`です。広い画面では幅を広げるのではなく1行に並ぶ数を増やし、スマートフォンでは1行に1つにします。
- **スマートフォンかどうか**は`useViewport().isMobile`で判定します。基準は`CLayout`の`breakpoint`（デフォルトは768px）で、この幅を下回るとシェルがスマートフォン用のレイアウトに切り替わるため、ページもそれに合わせて変わります。ページの構造が変わる場面で使ってください。たとえば、横の列をなくす、2列を1列にまとめる、固定バーをボトムバーの上に持ち上げる（[アプリシェル](app-shell.md#ページ下部に固定するバー)）といった場面です。一緒に返される`width`はウィンドウの幅なので、ページ独自の段階の切り替えに使えます。`@media (max-width: 767px)`は使わないでください。`breakpoint`の変更に追従しないうえ、メディアクエリの中ではCSS変数を使えないためです。
- **独自のコンポーネント**を狭い列にも広い列にも置く可能性がある場合は、ウィンドウではなく自分のボックスの幅を基準にします。キットのコンポーネントと同じように、`container-type: inline-size`と`@container`を使います。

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

## ページの横に並べるセクション一覧

セクションが続く長いページ（設定、レポートなど）では、プレイグラウンドの各ページと同じように、ページの右側に`CAnchor`を置いてセクションを一覧表示します。アンカーの列は幅が狭く（プレイグラウンドと同じ`--page-aside-w`）、ページをスクロールしても位置が固定され、一覧がウィンドウより長い場合は列の中だけでスクロールします。スマートフォンではページの横に場所がないので、アンカーは置かずにページに全幅を使わせます。プレイグラウンドでも、ウィンドウの幅が1100pxになるまではアンカーを表示しません。この幅になると、メニューの横のページに両方を置く余裕ができるからです。こうした段階の切り替えには`useViewport().width`を使います。アンカーが指す各見出しには、対応する`id`と`tabindex="-1"`を付けます。クリックするとフォーカスがその見出しに移るためです。`offset`には列の`top`を指定すると、セクションがアンカーと同じ高さに来ます。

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

## 操作の前に確認する

確認するのは元に戻せない操作の前だけにし、失われるものの大きさに応じて確認の方法を選びます。

| 何が起きるか                                                                                                                                                                                     | 確認の方法                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| 元に戻せる、または何も失われない（アーカイブ、非表示、移動）                                                                                                                                     | 確認は不要。そのまま実行し、トーストに**元に戻す**を表示（`actions`） |
| 1行で伝えられる小さな操作が1つ。キーの失効、保存済みファイルの削除、タグの削除、セッションの終了など                                                                                             | ボタンに`CPopconfirm`を付け、`danger`を指定                           |
| 多くのものが完全に失われる（クラスター、データの入ったバケット）、読んでもらうべき影響がある、名前の入力を求める、オプションがある（データも削除する）、または選択した多数の行をまとめて処理する | `CModal danger`                                                       |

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

確認の文では対象の名前を挙げ、ボタンのラベルは動詞にします（「Revoke」とし、「OK」とはしません）。`@confirm`がPromiseを返すと、サーバーが応答するまでパネルは開いたままになり、スピナーが表示されます。`false`を返した場合は、何も表示せずにパネルを開いたままにします。アプリが意図的に取りやめたという扱いです。インラインのハンドラーは代入した値を返すので、`@confirm="enabled = false"`と書いてもパネルは開いたままになります。ブロックにして`@confirm="() => { enabled = false }"`と書いてください。

## すべてのページが従うルール

- **`h1`は1つだけです。** `CPageHeader`のタイトルか、`CGreetingBanner`で始まるダッシュボードではそのあいさつ文がこれにあたります。どこでもセンテンスケース（文頭だけを大文字にする書き方）にし、「Add cluster」と書いて「Add Cluster」とはしません。感嘆符は使いません。
- **操作**については、`solid`のボタン（主要な操作）を領域ごとに1つだけにします。ボタンのラベルは動詞にします（「追加」「保存」「削除」）。ページ全体の操作は`CPageHeader #actions`に、一覧そのものに対する操作はツールバーの右側に、選択した行に対する操作はテーブルの上に置きます（何も選択されていない間は無効にし、選択数を`CBadge`で表示します）。
- **状態はコンポーネントが表示します。** ページ全体のスピナーは使いません。読み込み中は各コンポーネント（`CDataTable`、`CCard`、`CStatCard`、`CDescriptionList`）の`loading`で表します。初回の読み込みではスケルトンを表示し、再読み込みの間は表示中の内容をそのまま残して、薄くしたうえでスピナーを重ねます。こうすればページががたつきません。空の状態では何がないのかと最初の1つを追加する方法を伝え、エラーでは何が失敗したのかを伝えて「再試行」を提示します。
- **キットの部品に独自のスタイルを付けません。** コンポーネントの上から色、サイズ、余白を指定しないでください。コンポーネントの間に置く独自のマークアップには、デザイントークンを使います（`var(--space-4)`、`var(--fg-2)`。[テーマと表示密度](theming.md)を参照）。
- **プロパティは推測せず、必ず調べます。** `llms.txt`にはコンポーネントの一覧が、`docs/components/`にある各コンポーネントのファイルにはそのプロパティ、イベント、スロット、型が載っています（`COMPONENTS.md`にはすべてがまとめて載っています）。プレイグラウンドでは、各コンポーネントのあらゆる状態をコード付きで確認できます。
