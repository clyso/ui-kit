# 构建页面

页面就是 `RouterView` 在[应用框架](app-shell.md)里显示的内容。CLYSO 控制台的所有页面都遵循同一套骨架：

```
CPageHeader        breadcrumbs · title (the one h1) · status · description · actions
toolbar row        search and filters on the left, the list's own action on the right
content            a table, a set of cards, a form, a list of facts
CDrawer / CModal   detail and confirmation, opened from the content
```

从下面的方案中挑一个与页面相符的，然后只用组件库的组件来搭建：外观、间距、焦点、主题和手机布局都由组件自带。

## 列表页——“集群”

最常见的页面：一张可以筛选的表格，每一行都能打开对应的详情。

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

以下这些由表格自己处理，页面不必再管：`loading` 时显示骨架屏行；空结果（“暂无内容”，或你提供的 `#empty`）；设置 `filtered` 时显示“没有符合筛选条件的结果”；带“重试”的错误状态；排序；窄屏下的横向滚动。如果表格就是整个页面，设置 `result-size="lg"`，这些结果就会和空页面一样大，并带有插图。

工具栏用一个 `CSpace` 搭建：搜索框和筛选器单独包在一个 `CSpace` 里放在左侧，列表自身的操作（这里是 Refresh）放在右侧，两边用 `justify="space-between"` 分开。窄屏下这一行会折行，而不是横向滚动。工具栏里的控件都设为 `size="sm"`，这样搜索框、筛选器和 `CSegmented` 才能对齐。`CColumnPicker` 本身就是 `sm` 尺寸。

## 详情页——“集群 Frankfurt”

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

- 对象的各项信息用 `CDescriptionList` 展示（设置 `title`，并在 `#extra` 里放一个 Edit 按钮），不要自己用网格拼凑标签和值。
- 一排关键数字用 `CStatCard` 展示，每张卡片一个数字，放进自动填满整行的多列网格：`grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`，间距为 `gap: var(--space-3)`。屏幕越宽，每行放下的卡片越多，而不是卡片越宽，从左往右排列；手机上每行一张，占满整行。趋势用 `CSparkline` 放进卡片的 `#chart` 插槽。
- 销毁类操作要先询问，并写明对象的名称：“移除集群 Frankfurt？”。参见[操作前的确认](#操作前的确认)。

## 表单页——“添加集群”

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

- 表单用 `CForm`：它负责字段之间的间距，按 `rules` 中与各个 `CField` 的 `name` 对应的规则校验字段，只有全部校验通过时才触发 `submit` 并传出模型。表单的按钮放在 `#actions` 插槽里，在表单末尾排成一行。
- 每个控件都放在 `CField` 里：标签、提示和错误信息都由它负责，`for`、`aria-describedby` 和 `aria-invalid` 也由它关联好。有 `required` 规则时，标签后会显示星号。不要在控件下方自己写标签或错误文字。
- 表单在提交时校验，之后每个字段在值变化时重新校验。对于值得尽早提醒的格式，设置 `validate-on="blur"`，字段第一次失去焦点时就开始校验。错误信息要写明规则和改法（即规则的 `message`：“必须包含 https://”），并显示在字段上，而不是只显示在表单底部。保存后服务器返回的错误也要放到字段上：用 `CField` 的 `error`。
- 成功后：跳转或关闭，并调用 `useToast().success('Cluster added')`。

## 以代码形式编辑的配置——“存储池 rbd-fast”

规格保存在 Git 中的资源（这里是一个 Ceph 存储池）可以用三种方式编辑，用 `CSegmented` 切换：编辑各项值的表单、`CCodeEditor` 中的 YAML，以及把 YAML 与已应用版本对比的 `CDiffView`。三者始终彼此同步。集群实际运行的配置与 Git 中的不一致时，由 `CAlert` 提示；页面底部的固定栏用于应用更改。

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

- **应用的就是 YAML。** Apply 按原样写入文本，差异视图则把它与上次应用的文本对比。表单只是 YAML 中各项值的一种视图：在表单里修改会重新生成整段 YAML，因此在 YAML 中手写的注释会随之丢失。
- **YAML 解析失败时，表单不受影响。** 表单保留原来的值；从第一次离开编辑器起，YAML 的校验规则会指出出错的行（“Line 4: bad indentation of a mapping entry.”）。组件库不自带 YAML 解析器，请使用应用自己的（这里是 js-yaml）。
- **Apply 之前先校验。** 表单和 YAML 都保持挂载（用 `v-show`，而不是 `v-if`），所以 `CForm` 能同时校验两者；如果校验在隐藏的视图中失败，就切换到该视图，并把光标放到出错的位置（`@invalid`）。
- **漂移是指集群与 Git 之间的差异**，逐个值比较。两种处理方式都要提供：把集群恢复为 Git 中的配置，或者保留集群当前的值。保留的值会成为当前的编辑内容，Apply 之后它们就写入 Git。
- **固定栏**在有待应用的更改时通过 `CCollapseTransition` 展开，在手机上会抬到底部栏之上（[应用框架](app-shell.md#页面底部的固定栏)）。Discard 就是表单的重置；Apply 之后，用已应用的值调用 `reset()`，之后 Discard 就会回到这些值。

## 仪表盘——“概览”

仪表盘可以用 `CGreetingBanner` 代替 `CPageHeader` 开头：这时问候语就是页面唯一的 `h1`，仪表盘的控件（时间范围、Refresh）在它下方排成一行。接下来是一组 `CStatCard` 网格（少数几个关键数字，每个都带 `#chart`），然后是需要关注的列表，用 `CDataTable` 或 `CCard` 展示。不加装饰：只有当被测对象的状态值得留意时才使用颜色（统计卡片或标签的 `color`）。

同一时间段的折线图都要传入读数的 `timestamps`，并共用一个光标：给每个图表设置相同的 `group`，指向其中一个图表的 14:00 时，所有图表都会显示 14:00。在图表上拖选的时间段会通过它的 `v-model:zoom` 传回；要把它作为整个仪表盘的时间范围，就用它更新时间范围，再把这个范围传给每个图表的 `v-model:zoom`。

## 宽度与手机端

组件库的组件会填满分配给它的宽度，并自行适配；页面只需决定自己各列的宽度，使用 `--page-*` 宽度 token：`--page-form-max-w`、`--page-card-min-w`、`--page-stat-min-w`、`--page-aside-w`。

- **表单**只有一列，宽度以便于阅读的行宽为准，而不是和页面一样宽：`max-width: var(--page-form-max-w)`。字段填满这一列；两个较短的字段可以并排放在一行，在手机上则上下排列。
- **卡片和图表**放进网格，每行放下尽可能多的项，每项至少 `var(--page-card-min-w)` 宽，间距为 `var(--space-4)`。屏幕越宽，每行的项越多，而不是每项越宽；手机上每行一项。
- **是否为手机**看 `useViewport().isMobile`：窗口宽度低于 `CLayout` 的 `breakpoint`（默认 768 px）时即为手机，应用框架也正是在这时切换为手机布局，所以页面会与它同步变化。用它处理会改变页面结构的情况：去掉页面侧边的一栏、两列合并为一列、把固定栏抬到底部栏之上（[应用框架](app-shell.md#页面底部的固定栏)）。与它并列的 `width` 给出窗口宽度，供页面设置自己的断点。不要用 `@media (max-width: 767px)`：它不会随 `breakpoint` 变化，而且媒体查询里不能使用 CSS 变量。
- **你自己的组件**如果既可能放在窄列，也可能放在宽列，就要根据自身容器的宽度适配，而不是窗口宽度：使用 `container-type: inline-size` 和 `@container`，组件库的组件也是这样做的。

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

## 页面旁的章节列表

由多个章节组成的长页面（设置、报告）在右侧用 `CAnchor` 列出各个章节，演练场的每个页面都是这样做的。锚点所在的列很窄（`--page-aside-w`，与演练场相同），页面滚动时保持吸顶，列表比窗口还高时可以单独滚动。手机上页面旁边没有空间：去掉锚点，把整个宽度留给页面。演练场在窗口宽度达到 1100 px 之前也不显示锚点，到了这个宽度，菜单旁的页面才放得下两者；这类断点可以用 `useViewport().width` 实现。锚点指向的每个标题都要设置对应的 `id` 和 `tabindex="-1"`，因为点击后焦点会移到那里；`offset` 设为该列的 `top`，这样跳转后的章节正好与锚点平齐。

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

## 操作前的确认

只在无法撤回的操作之前询问，并按会损失多少来决定怎么问：

| 会发生什么                                                                                                                                   | 询问方式                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 可以撤销，或不会丢失任何东西（归档、隐藏、移动）                                                                                             | 不询问：直接执行，并在 toast 中提供 **撤销**（`actions`） |
| 一件小事，一句话就能说清：吊销密钥、删除已存储的文件、移除标签、结束会话                                                                     | 在按钮上用 `CPopconfirm`，设置 `danger`                   |
| 大量内容会永久丢失（一个集群、一个有数据的存储桶），或者有后果需要阅读、有名称需要输入、有选项可选（如同时删除数据），或一次处理多个选中的行 | `CModal danger`                                           |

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

问题里要写明对象，按钮用动词（“Revoke”，而不是“OK”）。如果 `@confirm` 返回 Promise，面板会保持打开并显示加载状态，直到服务器响应。返回 `false` 时面板同样保持打开，且不提示任何内容：这表示应用有意拒绝了这次操作。行内处理函数会返回它所赋的值，因此 `@confirm="enabled = false"` 也会让面板保持打开；请写成带花括号的函数体：`@confirm="() => { enabled = false }"`。

## 每个页面都要遵循的规则

- **只有一个 `h1`**：即 `CPageHeader` 的标题；如果仪表盘以 `CGreetingBanner` 开头，则是它的问候语。英文文案一律用句首大写（sentence case）：写“Add cluster”，不写“Add Cluster”。不用感叹号。
- **操作**：每个区域只有一个 `solid` 按钮（主要操作）；按钮文字用动词（“添加”“保存”“移除”）；页面的操作放在 `CPageHeader #actions` 中，列表自身的操作放在工具栏右侧，针对选中行的操作放在表格上方（未选中任何行时禁用，并用 `CBadge` 显示数量）。
- **状态交给组件处理**，不要用整页的加载图标。加载用组件自己的 `loading`（表格、卡片、统计卡片、描述列表都有）：首次加载显示骨架屏；刷新时已显示的内容保留在原处，变暗并显示加载图标，页面不会跳动。空状态要说明缺少什么、如何添加第一项；错误要说明哪里失败了，并提供“重试”。
- **不要手动修改组件库部件的样式**：不要在组件上覆盖颜色、尺寸或间距。组件之间你自己写的标记使用 token（`var(--space-4)`、`var(--fg-2)`；参见[主题与密度](theming.md)）。
- **查阅 prop，不要猜**：`llms.txt` 列出了所有组件，`docs/components/` 中每个组件的文件列出了它的 prop、事件、插槽和类型（`COMPONENTS.md` 把它们汇总在一处）；演练场展示每个组件在各种状态下的样子及其代码。
