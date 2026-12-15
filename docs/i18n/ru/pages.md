# Сборка страницы

Страница — это то, что `RouterView` показывает внутри
[каркаса приложения](app-shell.md). Все страницы консоли CLYSO устроены
одинаково:

```
CPageHeader        хлебные крошки · заголовок (единственный h1) · статус · описание · действия
панель             поиск и фильтры слева, собственное действие списка справа
содержимое         таблица, набор карточек, форма, список сведений
CDrawer / CModal   подробности и подтверждение, открываются из содержимого
```

Выберите ниже рецепт, который подходит вашей странице, и собирайте её только
из компонентов библиотеки: внешний вид, отступы, фокус, темы и раскладку для
телефона они дают сами.

## Страница списка — «Clusters»

Самый частый тип страницы — таблица объектов с фильтрами, где каждая строка
открывает подробности об объекте.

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

Многое таблица делает сама, и странице заботиться об этом не нужно. Пока
идёт `loading`, она показывает строки-скелетоны. Она сама выводит пустой
результат («Здесь пока ничего нет» или ваш слот `#empty`), сообщение «Ничего
не найдено по фильтрам», когда задан `filtered`, и ошибку с кнопкой
«Повторить», сортирует строки и прокручивается по горизонтали на узком
экране. Если таблица занимает всю страницу, `result-size="lg"` делает эти
состояния крупными, как у пустой страницы, с иллюстрациями.

Панель инструментов — это `CSpace` с `justify="space-between"`: слева поиск
и фильтры в отдельном вложенном `CSpace`, справа собственное действие списка
(здесь Refresh). На узком экране строка переносится, а не прокручивается
вбок. Элементы управления на панели — поиск, фильтры, `CSegmented` — имеют
`size="sm"`, поэтому совпадают по высоте. `CColumnPicker` и без этого имеет
размер `sm`.

## Страница объекта — «Cluster Frankfurt»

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

- Сведения об объекте выводите в `CDescriptionList` (с `title` и кнопкой
  Edit в слоте `#extra`), а не в самодельной сетке подписей.
- Ряд ключевых чисел — это карточки `CStatCard`, по одному числу в каждой,
  в сетке, столбцы которой заполняют весь ряд:
  `grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`
  с `gap: var(--space-3)`. На широком экране в ряд помещается больше
  карточек, а не более широкие карточки, и ряд заполняется слева; на
  телефоне карточки идут по одной в ряд, во всю ширину. Тренд показывайте
  в слоте `#chart` карточки с помощью `CSparkline`.
- Прежде чем что-то уничтожить, спросите подтверждение и назовите объект:
  «Удалить кластер Frankfurt?». Подробнее — в разделе
  [Подтверждение перед действием](#подтверждение-перед-действием).

## Страница формы — «Add cluster»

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

- Форма — это `CForm`: она расставляет отступы между полями, проверяет
  каждое поле по тем правилам из `rules`, ключ которых совпадает с `name`
  его `CField`, и генерирует `submit` с моделью, только когда все проверки
  пройдены. Кнопки
  формы помещаются в слот `#actions` и выстраиваются в ряд в её конце.
- Каждый элемент управления оборачивайте в `CField`: он отвечает за подпись,
  подсказку и ошибку и проставляет `for`, `aria-describedby` и
  `aria-invalid`. Правило `required` добавляет звёздочку после подписи.
  Никогда не пишите под элементом управления собственную подпись или текст
  ошибки.
- Форма проверяет поля при отправке, а затем перепроверяет каждое поле при
  его изменении. С `validate-on="blur"` поле проверяется с того момента, как
  его впервые покинули, — так стоит делать для формата, о котором лучше
  узнать пораньше. Ошибка называет правило и способ исправления (`message`
  правила: «Должен содержать https://») и показывается в самом поле, а не
  только внизу формы. Ошибку, которую сервер вернул после сохранения,
  выводите на поле через `error` у `CField`.
- После успешного сохранения перейдите на другую страницу или закройте форму
  и вызовите `useToast().success('Cluster added')`.

## Конфигурация, редактируемая как код — «Pool rbd-fast»

Ресурс, спецификация которого хранится в Git (здесь — пул Ceph), можно
редактировать тремя способами, переключаясь между ними через `CSegmented`:
в форме с его значениями, как YAML в `CCodeEditor` и в `CDiffView`, где YAML
сравнивается с тем, что было применено. Изменение в одном виде сразу видно
в остальных. `CAlert` предупреждает, когда кластер работает уже не с тем,
что лежит в Git, а панель внизу страницы применяет изменение.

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

- **Применяется именно YAML.** Apply записывает текст в том виде, в каком он
  есть, а diff сравнивает его с последним применённым текстом. Форма лишь
  показывает значения из YAML: изменение в форме записывает YAML заново,
  поэтому комментарий, набранный в YAML, при этом пропадает.
- **Если YAML не парсится, форма не меняется.** Она сохраняет прежние
  значения, а правило поля YAML указывает строку с ошибкой («Line 4: bad
  indentation of a mapping entry.») — с того момента, как редактор впервые
  покинули. Парсера YAML в библиотеке нет: используйте тот, что есть в
  приложении (здесь — js-yaml).
- **Apply сначала запускает проверку.** Форма и YAML остаются смонтированными
  (`v-show`, а не `v-if`), поэтому `CForm` проверяет оба вида. Если проверка
  не прошла в скрытом виде, этот вид открывается, а курсор ставится на
  ошибку (`@invalid`).
- **Расхождение показывает, чем кластер отличается от Git**, по каждому
  значению. Предложите оба выхода: вернуть кластер к тому, что лежит в Git, или
  оставить его значения — тогда они становятся правкой, и Apply записывает
  их в Git.
- **Панель внизу страницы** раскрывается через `CCollapseTransition`, пока
  есть что применить, а на телефоне поднимается над нижней панелью (см.
  [Каркас приложения](app-shell.md#закреплённая-панель-внизу-страницы)).
  Discard сбрасывает форму; после Apply вызовите `reset()` с применёнными
  значениями, и Discard будет возвращать уже к ним.

## Дашборд — «Overview»

Дашборд может начинаться с `CGreetingBanner` вместо `CPageHeader`: тогда
приветствие становится единственным `h1` страницы, а элементы управления
дашборда (выбор периода, Refresh) стоят в ряд под ним. Дальше идёт сетка
`CStatCard` (несколько самых важных чисел, у каждой карточки свой
`#chart`), а за ней — списки, требующие внимания, в виде `CDataTable` или
`CCard`. Никаких украшений: цвет (`color` у карточки показателя или тега)
используйте только там, где на состояние измеряемого объекта стоит обратить
внимание.

Линейным графикам за один и тот же период передайте `timestamps` их
показаний и дайте общий курсор: задайте всем одинаковый `group`, и наведение
на 14:00 на одном графике покажет 14:00 на всех. Период, выделенный
протягиванием по графику, возвращается через его `v-model:zoom`. Чтобы
сделать его периодом всего дашборда, задайте по нему период дашборда и
передайте этот период в `v-model:zoom` каждого графика.

## Ширина и телефон

Компоненты библиотеки заполняют отведённую им ширину и подстраиваются под
неё. Страница решает только, какой ширины будут её собственные столбцы, и
задаёт эту ширину токенами `--page-*`: `--page-form-max-w`,
`--page-card-min-w`, `--page-stat-min-w`, `--page-aside-w`.

- **Форма** — это один столбец шириной в удобную для чтения строку, а не во
  всю страницу: `max-width: var(--page-form-max-w)`. Поля заполняют
  столбец; два коротких поля могут стоять в одном ряду, а на телефоне — одно
  под другим.
- **Карточки и графики** ставятся в сетку, где в ряд помещается столько
  элементов, сколько позволяет место, каждый шириной не меньше
  `var(--page-card-min-w)` и с промежутком `var(--space-4)`. На широком
  экране в ряду их становится больше, а не шире; на телефоне — по одному.
- **Телефон это или нет**, сообщает `useViewport().isMobile`: он равен
  `true` ниже `breakpoint` у `CLayout` (по умолчанию 768 px), где каркас
  переходит на телефонную раскладку, поэтому страница меняется вместе с ним.
  Используйте его для того, что меняет структуру страницы: убрать боковой
  столбец, свести два столбца в один, поднять закреплённую панель над
  нижней панелью (см.
  [Каркас приложения](app-shell.md#закреплённая-панель-внизу-страницы)).
  Соседнее поле `width` даёт ширину окна, если странице нужен свой
  брейкпоинт. Не используйте `@media (max-width: 767px)`: такой запрос не
  следует за `breakpoint`, а CSS-переменную в медиазапросе использовать
  нельзя.
- **Собственный компонент**, который может оказаться и в узком столбце, и в
  широком, ориентируется на ширину своего блока, а не окна: используйте
  `container-type: inline-size` и `@container`, как это делают компоненты
  библиотеки.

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

## Список разделов сбоку от страницы

Если страница длинная и состоит из разделов (настройки, отчёт), перечислите
их в `CAnchor` справа — так сделано на каждой странице документации. Столбец
с якорем узкий (`--page-aside-w`, как в документации), закрепляется при
прокрутке страницы и прокручивается сам, если список не помещается в окно по
высоте. На телефоне места рядом со страницей нет: уберите якорь и отдайте
странице всю ширину. Документация тоже не показывает его, пока ширина окна
меньше 1100 px: начиная с неё страницам рядом с меню хватает места и для
содержимого, и для якоря. Такой брейкпоинт задают по `useViewport().width`.
У каждого заголовка, который упомянут в якоре, должен быть указанный там
`id` и `tabindex="-1"`, потому что по клику фокус переходит на заголовок.
`offset` равен `top` столбца, чтобы раздел останавливался вровень с якорем.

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

## Подтверждение перед действием

Спрашивайте только перед тем, что нельзя отменить, а форму вопроса выбирайте
в зависимости от того, что будет потеряно:

| Что происходит                                                                                                                                                                                                  | Как спросить                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Действие можно отменить или ничего не теряется (архивировать, скрыть, переместить)                                                                                                                              | никак: выполните действие и предложите **Отменить** в тосте (`actions`) |
| Одна мелочь, которую можно описать одной строкой: отозвать ключ, удалить сохранённый файл, снять тег, завершить сеанс                                                                                           | `CPopconfirm` на кнопке, `danger`                                       |
| Многое теряется безвозвратно (кластер, бакет с данными), есть последствия, о которых нужно прочитать, имя, которое нужно ввести, дополнительная настройка (заодно удалить данные) или выбрано сразу много строк | `CModal danger`                                                         |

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

Вопрос называет объект, а на кнопке написан глагол («Revoke», а не «OK»).
Если `@confirm` возвращает Promise, панель остаётся открытой со спиннером,
пока не ответит сервер. Если обработчик возвращает `false`, панель остаётся
открытой и ничего не сообщает: приложение намеренно отказалось от действия.
Встроенный обработчик возвращает то, что присваивает, поэтому
`@confirm="enabled = false"` тоже оставит панель открытой. Пишите блок:
`@confirm="() => { enabled = false }"`.

## Правила для всех страниц

- **Один `h1`** — заголовок `CPageHeader` или приветствие дашборда, который
  начинается с `CGreetingBanner` вместо него. Везде пишите с заглавной буквы
  только первое слово: «Добавить кластер», а не «Добавить Кластер». Без
  восклицательных знаков.
- **Действия**: в каждой области одна кнопка `solid` (главное действие);
  подписи кнопок — глаголы («Добавить», «Сохранить», «Удалить»). Действия
  страницы размещайте в `CPageHeader #actions`, собственное действие списка —
  справа на панели инструментов, действия над выбранными строками — над
  таблицей (пока ничего не выбрано, они неактивны, а число выбранных
  показывает `CBadge`).
- **Состояния показывают сами компоненты**, а не спиннер на всю страницу.
  Загрузка — это их проп `loading` (у таблицы, карточки, карточки
  показателя, списка сведений): при первой загрузке виден скелетон, а при
  обновлении уже показанное остаётся на месте, приглушённое и под спиннером,
  чтобы страница не прыгала. Пустое состояние говорит, чего не хватает и как
  добавить первый элемент; ошибка говорит, что не удалось, и предлагает
  «Повторить».
- **Никаких самодельных стилей для частей библиотеки**: не задавайте поверх
  компонентов свои цвета, размеры и отступы. Ваша собственная разметка между
  ними использует токены (`var(--space-4)`, `var(--fg-2)`; см.
  [Темы и плотность](theming.md)).
- **Сверяйтесь с пропсами, а не угадывайте**: `llms.txt` перечисляет
  компоненты, файл каждого компонента в `docs/components/` описывает его
  пропсы, события, слоты и типы (в `COMPONENTS.md` собраны все сразу), а
  документация показывает каждый компонент во всех состояниях вместе с
  кодом.
