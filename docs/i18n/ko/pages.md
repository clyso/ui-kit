# 페이지 만들기

페이지는 [앱 셸](app-shell.md) 안에서 `RouterView`가 보여 주는 화면입니다. CLYSO 콘솔의 페이지는 모두 같은 뼈대로 이루어집니다.

```
CPageHeader        브레드크럼 · 제목(유일한 h1) · 상태 · 설명 · 동작
툴바 행            왼쪽에 검색과 필터, 오른쪽에 목록의 동작
내용               테이블, 카드 모음, 폼, 정보 목록
CDrawer / CModal   상세 정보와 확인, 내용에서 열림
```

아래에서 만들려는 페이지에 맞는 레시피를 고르고, 키트 컴포넌트만으로 조합하세요. 모양, 간격, 포커스, 테마, 휴대폰 레이아웃은 컴포넌트에 이미 갖춰져 있습니다.

## 목록 페이지 — “Clusters”

가장 흔한 페이지입니다. 항목이 테이블에 나열되고, 필터로 범위를 좁힐 수 있으며, 행을 클릭하면 그 항목의 상세 정보가 열립니다.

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

다음은 테이블이 알아서 처리하므로 페이지에서 따로 만들 필요가 없습니다. `loading` 동안의 스켈레톤 행, 빈 상태(“아직 항목이 없습니다” 또는 직접 넣은 `#empty`), `filtered`일 때의 “필터와 일치하는 항목이 없습니다”, 다시 시도 버튼이 있는 오류, 정렬, 좁은 화면에서의 가로 스크롤입니다. 테이블이 페이지 전체를 차지한다면 `result-size="lg"`를 지정하세요. 이런 결과 화면이 빈 페이지만큼 커지고 일러스트도 함께 표시됩니다.

툴바는 `CSpace`로 만듭니다. 왼쪽에는 검색과 필터를 별도의 `CSpace`에 담아 두고, 오른쪽에는 목록의 동작(여기서는 Refresh 버튼)을 두며, 둘 사이는 `justify="space-between"`으로 벌립니다. 좁은 화면에서는 가로로 스크롤되는 대신 줄이 바뀝니다. 툴바의 컨트롤에는 `size="sm"`을 지정해 검색, 필터, `CSegmented`의 높이를 맞춥니다. `CColumnPicker`는 따로 지정하지 않아도 `sm`입니다.

## 상세 페이지 — “Cluster Frankfurt”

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

- 정보는 `CDescriptionList`로 보여 줍니다(`title`을 지정하고, Edit 버튼은 `#extra` 슬롯에 둡니다). 레이블과 값을 격자로 직접 배치하지 마세요.
- 중요한 숫자들은 숫자 하나에 `CStatCard` 하나씩 담아, 행을 가득 채우는 열 그리드에 놓습니다. 그리드는
  `grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`,
  간격은 `gap: var(--space-3)`입니다. 넓은 화면에서는 카드가 넓어지는 대신 왼쪽부터 한 행에 더 많이 들어가고, 휴대폰에서는 한 행에 하나씩 전체 너비로 표시됩니다. 추세는 카드의 `#chart` 슬롯에 `CSparkline`으로 넣습니다.
- 무언가를 삭제할 때는 먼저 대상의 이름을 밝혀 확인을 받습니다(“Frankfurt 클러스터를 제거하시겠습니까?”). [동작 전에 확인하기](#동작-전에-확인하기)를 참고하세요.

## 폼 페이지 — “Add cluster”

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

- 폼은 `CForm`으로 만듭니다. `CForm`은 필드 사이 간격을 잡고, 각 필드를 그 `CField`의 `name`에 해당하는 `rules`로 검사하며, 모든 검사를 통과했을 때만 모델과 함께 `submit` 이벤트를 발생시킵니다. 버튼은 `#actions` 슬롯에 넣으면 폼 끝에 한 줄로 놓입니다.
- 모든 컨트롤은 `CField` 안에 둡니다. `CField`가 레이블, 힌트, 오류를 맡고 `for`, `aria-describedby`, `aria-invalid`를 연결합니다. `required` 규칙이 있으면 레이블 뒤에 별표가 붙습니다. 컨트롤 아래에 레이블이나 오류 문구를 직접 쓰지 마세요.
- 폼은 제출할 때 검사하고, 그 뒤로는 필드가 바뀔 때마다 그 필드를 다시 검사합니다. `validate-on="blur"`를 지정하면 필드를 처음 벗어날 때부터 검사하므로, 일찍 알려 주는 편이 좋은 형식에 쓰세요. 오류 메시지는 어떤 규칙에 걸렸는지와 어떻게 고치는지 알려 주며(규칙의 `message`: “Must include https://”), 맨 아래에만 모아 두지 말고 해당 필드에 표시합니다. 저장한 뒤 서버에서 돌아온 오류도 필드에 표시하며, 이때는 `CField`의 `error` prop을 씁니다.
- 성공하면 다른 페이지로 이동하거나 창을 닫고, `useToast().success('Cluster added')`를 호출합니다.

## 코드로 편집하는 설정 — “Pool rbd-fast”

스펙이 Git에 있는 리소스(여기서는 Ceph 풀)는 세 가지 방식으로 편집하며, 방식은 `CSegmented`로 전환합니다. 값을 편집하는 폼, `CCodeEditor`에서 편집하는 YAML, 그리고 마지막으로 적용된 내용과 YAML을 비교하는 `CDiffView`입니다. 어느 쪽에서 고쳐도 나머지가 따라 바뀝니다. 클러스터가 Git에 있는 내용과 다르게 실행되고 있으면 `CAlert`가 알려 주고, 하단의 바에서 변경 사항을 적용합니다.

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

- **적용되는 것은 YAML입니다.** Apply는 텍스트를 있는 그대로 반영하고, diff는 그 텍스트를 마지막으로 적용한 텍스트와 비교합니다. 폼은 그 값을 보여 주는 뷰일 뿐입니다. 폼에서 무언가를 바꾸면 YAML을 새로 쓰므로, YAML에 입력한 주석도 함께 사라집니다.
- **읽을 수 없는 YAML은 폼을 건드리지 않습니다.** 폼은 기존 값을 그대로 유지하고, YAML 필드의 규칙이 문제가 있는 줄을 알려 줍니다(“Line 4: bad indentation of a mapping entry.”). 이 메시지는 에디터를 처음 벗어날 때부터 표시됩니다. 키트에는 YAML 파서가 없으므로 앱에서 쓰는 파서를 사용하세요(여기서는 js-yaml).
- **Apply는 먼저 검사합니다.** 폼과 YAML은 계속 마운트된 상태로 두므로(`v-if`가 아니라 `v-show`) `CForm`이 둘 다 검사합니다. 숨겨진 쪽에서 검사에 실패하면 그 뷰를 보여 주고 커서를 그곳에 둡니다(`@invalid`).
- **드리프트는 클러스터와 Git의 차이**이며, 값 하나하나를 비교해 찾습니다. 해결 방법은 두 가지 모두 제공하세요. 클러스터를 Git 상태로 되돌리거나, 클러스터의 값을 유지하는 것입니다. 유지한 값은 편집 내용이 되고, Apply를 누르면 Git의 값이 됩니다.
- **바**는 적용할 내용이 있는 동안 `CCollapseTransition`으로 펼쳐지고, 휴대폰에서는 하단 바 위로 올라갑니다([앱 셸](app-shell.md#페이지-하단에-고정된-바)). Discard는 폼을 초기화합니다. Apply 뒤에 적용된 값으로 `reset()`을 호출하면, 이후 Discard는 그 값으로 되돌립니다.

## 대시보드 — “Overview”

대시보드는 `CPageHeader` 대신 `CGreetingBanner`로 시작할 수 있습니다. 그러면 인사말이 페이지의 유일한 `h1`이 되고, 대시보드의 컨트롤(기간 선택, 새로고침)은 그 아래 한 줄에 놓입니다. 그다음에는 `CStatCard` 그리드(꼭 봐야 할 몇 가지 숫자, 각각 `#chart` 포함)가 오고, 그 아래에 주의가 필요한 목록을 `CDataTable`이나 `CCard`로 둡니다. 장식은 넣지 마세요. 색(통계 카드나 태그의 `color`)은 측정 대상의 상태를 눈여겨봐야 할 때만 씁니다.

같은 기간을 보여 주는 꺾은선형 차트들은 측정값의 `timestamps`를 넘기고 커서 하나를 공유합니다. 모든 차트에 같은 `group`을 지정하면, 한 차트에서 14:00을 가리킬 때 모든 차트에 14:00이 표시됩니다. 차트에서 드래그로 고른 기간은 그 차트의 `v-model:zoom`으로 돌아옵니다. 이 기간을 대시보드 전체의 기간으로 쓰려면, 그 값으로 기간을 설정하고 그 기간을 모든 차트의 `v-model:zoom`에 넘기세요.

## 너비와 휴대폰

키트의 컴포넌트는 주어진 너비를 채우고 그 너비에 맞춰 스스로 배치됩니다. 페이지는 자기 열의 너비만 정하면 되며, 이때 `--page-*` 너비 토큰을 씁니다. 토큰은 `--page-form-max-w`, `--page-card-min-w`, `--page-stat-min-w`, `--page-aside-w`입니다.

- **폼**은 한 열로 두고, 너비는 페이지 전체가 아니라 한 줄을 읽기 편한 길이로 제한합니다(`max-width: var(--page-form-max-w)`). 필드는 그 열을 채웁니다. 짧은 필드 두 개는 한 행에 나란히 둘 수 있고, 휴대폰에서는 위아래로 놓입니다.
- **카드와 차트**는 공간이 되는 만큼 한 행에 넣는 그리드에 배치합니다. 각 항목의 너비는 최소 `var(--page-card-min-w)`이고 간격은 `var(--space-4)`입니다. 넓은 화면에서는 항목이 넓어지는 대신 한 행에 더 많이 들어가고, 휴대폰에서는 한 행에 하나씩 들어갑니다.
- **휴대폰인지 여부**는 `useViewport().isMobile`로 판단합니다. 창이 `CLayout`의 `breakpoint`(기본값 768px)보다 좁으면 true이며, 셸이 휴대폰 레이아웃으로 바뀌는 바로 그 지점이므로 페이지도 셸과 함께 바뀝니다. 페이지의 구조가 달라질 때 쓰세요. 옆 열을 빼거나, 두 열을 한 열로 합치거나, 고정된 바를 하단 바 위로 올리는 경우입니다([앱 셸](app-shell.md#페이지-하단에-고정된-바)). 함께 제공되는 `width`는 창의 너비를 알려 주므로, 페이지에 맞는 단계를 직접 정할 때 씁니다. `@media (max-width: 767px)`는 쓰지 마세요. `breakpoint`를 바꿔도 따라 바뀌지 않고, 미디어 쿼리에는 CSS 변수를 쓸 수 없습니다.
- 좁은 열에도 넓은 열에도 놓일 수 있는 **직접 만든 컴포넌트**는 창이 아니라 자기 상자의 크기를 기준으로 삼습니다. 키트의 컴포넌트처럼 `container-type: inline-size`와 `@container`를 쓰세요.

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

## 페이지 옆의 섹션 목록

섹션이 여러 개인 긴 페이지(설정, 보고서)는 플레이그라운드의 각 페이지처럼 오른쪽에 `CAnchor`로 섹션 목록을 둡니다. 앵커가 들어가는 열은 좁고(플레이그라운드처럼 `--page-aside-w`), 페이지를 스크롤해도 제자리에 고정되며, 목록이 창보다 길면 따로 스크롤됩니다. 휴대폰에서는 페이지 옆에 공간이 없으니 앵커를 빼고 페이지에 전체 너비를 주세요. 플레이그라운드는 창 너비가 1100px이 될 때까지는 앵커를 표시하지 않습니다. 그 너비부터 메뉴 옆의 페이지에 둘 다 들어갈 공간이 생기기 때문입니다. 이런 단계는 `useViewport().width`로 정할 수 있습니다. 앵커를 클릭하면 포커스가 해당 제목으로 이동하므로, 앵커가 가리키는 각 제목에는 그 `id`와 `tabindex="-1"`을 지정합니다. `offset`은 열의 `top`과 같은 값이므로, 이동한 섹션이 앵커와 같은 높이에 놓입니다.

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

## 동작 전에 확인하기

되돌릴 수 없는 동작 전에만 확인을 받고, 잃게 되는 것의 크기에 맞춰 확인 방식을 고르세요.

| 일어나는 일                                                                                                                                            | 확인 방법                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| 되돌릴 수 있거나 잃는 것이 없는 동작(보관, 숨기기, 이동)                                                                                               | 묻지 않고 바로 실행한 뒤, 토스트에 **실행 취소**를 제공합니다(`actions`) |
| 한 줄로 설명되는 작은 대상 하나: 키 해지, 저장된 파일 삭제, 태그 제거, 세션 종료                                                                       | 버튼에 `CPopconfirm`, `danger`                                           |
| 영영 잃는 것이 많거나(클러스터, 데이터가 든 버킷), 읽어 봐야 할 결과, 입력할 이름, 선택 사항(데이터도 삭제)이 있거나, 여러 행을 한꺼번에 처리하는 동작 | `CModal danger`                                                          |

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

질문에는 대상을 밝히고, 버튼에는 동작을 씁니다(“확인”이 아니라 “해지”). `@confirm`이 Promise를 반환하면 서버가 응답할 때까지 패널이 열린 채 스피너를 보여 줍니다. `false`를 반환하면 아무것도 알리지 않고 패널을 열어 둡니다. 앱이 일부러 거절한 경우입니다. 인라인 핸들러는 대입한 값을 반환하므로 `@confirm="enabled = false"`도 패널을 열어 둡니다. 이럴 때는 블록으로 쓰세요(`@confirm="() => { enabled = false }"`).

## 모든 페이지가 따르는 규칙

- **`h1`은 하나만**: `CPageHeader`의 제목이거나, `CGreetingBanner`로 시작하는 대시보드라면 그 인사말입니다. 영문 문구는 어디서나 첫 단어만 대문자로 씁니다(“Add Cluster”가 아니라 “Add cluster”). 느낌표는 쓰지 않습니다.
- **동작**: 영역마다 `solid` 버튼(주요 동작)은 하나만 둡니다. 버튼 문구는 동사로 씁니다(“추가”, “저장”, “제거”). 페이지의 동작은 `CPageHeader #actions`에, 목록의 동작은 툴바 오른쪽에, 선택한 행에 대한 동작은 테이블 위에 둡니다(선택한 행이 없으면 비활성화하고, 개수는 `CBadge`로 표시합니다).
- **상태는 컴포넌트가 보여 줍니다.** 페이지 전체를 덮는 스피너는 쓰지 않습니다. 로딩은 컴포넌트의 `loading` prop으로 표시합니다(테이블, 카드, 통계 카드, 설명 목록). 처음 불러올 때는 스켈레톤이 나오고, 새로고침할 때는 보이던 내용이 그대로 남은 채 스피너 아래에서 흐리게 표시되므로 페이지가 들썩이지 않습니다. 빈 상태는 무엇이 없는지와 첫 항목을 추가하는 방법을 알려 주고, 오류 상태는 무엇이 실패했는지 알려 주며 다시 시도를 제공합니다.
- **키트 구성 요소에 스타일을 직접 입히지 마세요.** 컴포넌트 위에 색, 크기, 간격을 덮어쓰지 않습니다. 컴포넌트 사이에 넣는 직접 만든 마크업에는 토큰을 씁니다(`var(--space-4)`, `var(--fg-2)`. [테마와 밀도](theming.md) 참고).
- **props는 추측하지 말고 찾아보세요.** `llms.txt`에 컴포넌트 목록이 있고, `docs/components/`에 있는 컴포넌트별 파일에 props, 이벤트, 슬롯, 타입이 정리되어 있습니다(`COMPONENTS.md`에는 전부 한곳에 모여 있습니다). 플레이그라운드는 각 컴포넌트를 모든 상태와 함께 코드로 보여 줍니다.
