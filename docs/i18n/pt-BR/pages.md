# Montando uma página

Uma página é o que o `RouterView` exibe dentro do
[shell do app](app-shell.md). Todas as páginas de um console da CLYSO seguem
a mesma estrutura:

```
CPageHeader        breadcrumbs · title (the one h1) · status · description · actions
toolbar row        search and filters on the left, the list's own action on the right
content            a table, a set of cards, a form, a list of facts
CDrawer / CModal   detail and confirmation, opened from the content
```

Escolha abaixo a receita que corresponde à sua página e monte-a apenas com
componentes do kit: a aparência, os espaçamentos, o foco, os temas e o layout
para celular já vêm com eles.

## Página de lista — “Clusters”

É o tipo de página mais comum: uma tabela de itens com filtros, em que cada
linha abre os detalhes do item.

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

A tabela já cuida sozinha de várias coisas, então a página não precisa
fazê-las: as linhas de skeleton enquanto `loading` estiver ativo, o resultado
vazio (“Nada aqui ainda” ou o seu `#empty`), o aviso “Nada corresponde aos
filtros” enquanto `filtered` estiver ativo, o erro com o botão Tentar
novamente, a ordenação e a rolagem horizontal em telas estreitas. Quando a
tabela ocupa a página inteira, `result-size="lg"` deixa esses resultados do
tamanho de uma página vazia, com as ilustrações.

A barra de ferramentas é um `CSpace`. À esquerda ficam a pesquisa e os filtros,
em um `CSpace` próprio; à direita, a ação da própria lista (aqui, Atualizar); e
`justify="space-between"` separa os dois lados. Em telas estreitas, a linha
quebra em vez de rolar para o lado. Os controles da barra usam `size="sm"` para
ficarem alinhados: a pesquisa, os filtros, um `CSegmented`. O `CColumnPicker`
já vem em `sm`.

## Página de detalhes — “Cluster Frankfurt”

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

- As informações do objeto ficam em um `CDescriptionList` (com `title` e um
  botão Editar em `#extra`), nunca em uma grade de rótulos montada à mão.
- Uma linha de números importantes é feita de `CStatCard`s, um número em cada,
  em uma grade de colunas que preenchem a linha:
  `grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--page-stat-min-w)), 1fr))`
  com `gap: var(--space-3)`. Em uma tela larga cabem mais cards por linha, a
  partir da esquerda, em vez de cards mais largos; no celular aparece um por
  linha, na largura toda. Uma tendência vai no `#chart` do card, como um
  `CSparkline`.
- Antes de destruir algo, peça confirmação e diga o nome do objeto: “Remover o
  cluster Frankfurt?”. Veja
  [Pedir confirmação antes de uma ação](#pedir-confirmação-antes-de-uma-ação).

## Página de formulário — “Adicionar cluster”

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

- O formulário é um `CForm`: ele espaça os campos, valida cada um pelas `rules`
  definidas para o `name` do seu `CField` e só emite `submit` com o modelo
  quando todas as validações passam. Os botões do formulário vão em
  `#actions`, em uma linha no fim dele.
- Todo controle fica dentro de um `CField`, que cuida do rótulo, da dica e do
  erro e conecta `for`, `aria-describedby` e `aria-invalid`. Uma regra
  `required` coloca o asterisco depois do rótulo. Nunca escreva por conta
  própria um rótulo ou um texto de erro abaixo de um controle.
- O formulário valida tudo ao enviar e, a partir daí, valida cada campo de novo
  sempre que ele muda. Com `validate-on="blur"`, o campo passa a ser validado
  desde a primeira vez que perde o foco, o que é útil para formatos sobre os
  quais vale avisar cedo. O erro diz qual regra falhou e como corrigir (é a
  `message` da regra: “Must include https://”) e aparece no próprio campo,
  nunca só no fim do formulário. Um erro que o servidor devolve depois de
  salvar também vai para o campo, pelo `error` do `CField`.
- Em caso de sucesso, navegue para outra página ou feche o formulário e chame
  `useToast().success('Cluster added')`.

## Configuração editada como código — “Pool rbd-fast”

Um recurso cuja especificação fica no Git (aqui, um pool do Ceph) pode ser
editado de três formas, alternadas por um `CSegmented`: um formulário com os
valores dele, o YAML em um `CCodeEditor` e um `CDiffView` que compara o YAML
com o que foi aplicado. As três se mantêm sincronizadas. Um `CAlert` avisa
quando o cluster deixou de rodar o que está no Git, e uma barra na parte de
baixo da página aplica a alteração.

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

- **O que se aplica é o YAML.** Aplicar grava o texto exatamente como está, e o
  diff o compara com o último texto aplicado. O formulário é só uma
  visualização dos valores desse YAML: cada alteração no formulário reescreve o
  YAML do zero, então um comentário digitado no YAML se perde nessa reescrita.
- **Um YAML inválido não mexe no formulário.** O formulário mantém os valores
  que tinha, e a regra do YAML indica a linha do problema (“Line 4: bad
  indentation of a mapping entry.”) a partir da primeira vez que o editor perde
  o foco. O kit não inclui um parser de YAML: use o do seu app (aqui, o
  js-yaml).
- **Aplicar valida antes.** O formulário e o YAML continuam montados (`v-show`,
  e não `v-if`), então o `CForm` valida os dois. Quando uma validação falha em
  uma visualização oculta, essa visualização aparece e o cursor vai para o
  campo com erro (`@invalid`).
- **A divergência é a diferença entre o cluster e o Git**, valor por valor.
  Ofereça as duas saídas: fazer o cluster voltar ao que está no Git ou manter
  os valores do cluster. Nesse caso, eles viram a edição, e Aplicar os grava no
  Git.
- **A barra** se abre com `CCollapseTransition` enquanto houver algo para
  aplicar e, no celular, fica acima da barra inferior
  ([o shell do app](app-shell.md#uma-barra-fixa-no-pé-da-página)). Descartar é
  o reset do formulário; depois de Aplicar, chamar `reset()` com os valores
  aplicados faz com que Descartar passe a voltar para eles.

## Dashboard — “Visão geral”

Um dashboard pode começar com um `CGreetingBanner` no lugar do `CPageHeader`.
Nesse caso, a saudação é o único `h1` da página, e os controles do dashboard
(um intervalo de tempo, Atualizar) ficam em uma linha logo abaixo dela. Em
seguida vem uma grade de `CStatCard`s (os poucos números que importam, cada um
com o seu `#chart`) e, depois, as listas que pedem atenção, em `CDataTable`s ou
`CCard`s. Nada de decoração: use cor (`color` em um stat card ou em uma tag)
só onde o estado do que está sendo medido merece atenção.

Gráficos de linha do mesmo período informam os `timestamps` das leituras e
compartilham um único cursor: com o mesmo `group` em todos, apontar para 14:00
em um deles mostra 14:00 em todos. Quando um período é selecionado arrastando
sobre um gráfico, ele volta pelo `v-model:zoom` desse gráfico. Para transformar
esse período no intervalo de tempo do dashboard, atualize o intervalo a partir
dele e passe o intervalo para o `v-model:zoom` de todos os gráficos.

## Larguras e celular

Os componentes do kit ocupam a largura que recebem e se adaptam a ela. A página
só decide a largura das próprias colunas, com os tokens de largura `--page-*`:
`--page-form-max-w`, `--page-card-min-w`, `--page-stat-min-w`,
`--page-aside-w`.

- **Um formulário** tem uma coluna só, com a largura de uma linha confortável
  de ler, e não a da página inteira: `max-width: var(--page-form-max-w)`. Os
  campos ocupam a coluna toda; dois campos curtos podem dividir uma linha e, no
  celular, ficam um embaixo do outro.
- **Cards e gráficos** ficam em uma grade que acomoda por linha tantos quantos
  couberem, cada um com pelo menos `var(--page-card-min-w)` de largura e
  `var(--space-4)` de espaço entre eles. Uma tela larga mostra mais itens por
  linha, e não itens mais largos; o celular mostra um só.
- **Se é celular ou não**, quem diz é `useViewport().isMobile`: ele fica ativo
  abaixo do `breakpoint` do `CLayout` (768 px por padrão), onde o shell passa
  para o layout de celular, e assim a página muda junto com o shell. Use-o para
  o que muda a estrutura da página: tirar uma coluna lateral, juntar duas
  colunas em uma, subir uma barra fixa acima da barra inferior
  ([o shell do app](app-shell.md#uma-barra-fixa-no-pé-da-página)). Ao lado
  dele, `width` informa a largura da janela, para um breakpoint próprio da
  página. Não use `@media (max-width: 767px)`: a media query não acompanha o
  `breakpoint`, e uma variável CSS não pode ser usada dentro dela.
- **Um componente seu** que pode ficar tanto em uma coluna estreita quanto em
  uma larga deve consultar o próprio contêiner, e não a janela:
  `container-type: inline-size` e `@container`, como fazem os componentes do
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

## Lista de seções ao lado da página

Uma página longa, dividida em seções (configurações, um relatório), lista essas
seções em um `CAnchor` à direita, como o playground faz em cada uma das suas
páginas. A coluna da âncora é estreita (`--page-aside-w`, como no playground),
fica fixa enquanto a página rola e tem rolagem própria quando a lista é mais
alta que a janela. No celular não há espaço ao lado da página: deixe a âncora
de fora e dê à página a largura toda. O playground também a omite enquanto a
janela tem menos de 1100 px de largura, porque só a partir daí as páginas dele,
ao lado do menu, têm espaço para as duas coisas; `useViewport().width` permite
criar um breakpoint assim. Cada título que a âncora lista tem o `id`
correspondente e `tabindex="-1"`, porque o clique move o foco para ele. O
`offset` é o `top` da coluna, para que a seção pare na altura da âncora.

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

## Pedir confirmação antes de uma ação

Peça confirmação só antes do que não tem volta, e escolha o peso da pergunta
conforme o que se perde:

| O que acontece                                                                                                                                                                                           | Como perguntar                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Dá para desfazer, ou nada se perde (arquivar, ocultar, mover)                                                                                                                                            | nada: execute e ofereça **Desfazer** em um toast (`actions`) |
| Uma coisa pequena, que cabe em uma linha: revogar uma chave, excluir um arquivo armazenado, remover uma tag, encerrar uma sessão                                                                         | `CPopconfirm` no botão, com `danger`                         |
| Muita coisa perdida para sempre (um cluster, um bucket com dados), consequências que precisam ser lidas, um nome a digitar, uma opção (excluir também os dados) ou muitas linhas selecionadas de uma vez | `CModal danger`                                              |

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

A pergunta diz o nome do objeto, e o botão é o verbo (“Revogar”, nunca “OK”).
Um `@confirm` que retorna uma Promise mantém o painel aberto, com um spinner,
até o servidor responder. Se ele retornar `false`, o painel continua aberto sem
mostrar nenhum aviso: o app recusou de propósito. Um handler inline retorna o
valor que atribui, então `@confirm="enabled = false"` também mantém o painel
aberto; nesse caso, escreva um bloco: `@confirm="() => { enabled = false }"`.

## Regras que toda página segue

- **Um único `h1`**: o título do `CPageHeader` ou, em um dashboard que começa
  com um `CGreetingBanner`, a saudação. Em todos os textos, só a primeira
  palavra leva maiúscula: “Adicionar cluster”, e não “Adicionar Cluster”. Nada
  de pontos de exclamação.
- **Ações**: um único botão `solid` (a ação principal) por região. Os botões
  são verbos (“Adicionar”, “Salvar”, “Remover”). As ações da página ficam em
  `CPageHeader #actions`, a ação da própria lista fica à direita da barra de
  ferramentas, e as ações sobre as linhas selecionadas ficam acima da tabela
  (desativadas enquanto nada estiver selecionado, com a contagem em um
  `CBadge`).
- **Os estados ficam por conta dos componentes**, nunca de um spinner de
  página. O carregamento é o `loading` deles (na tabela, em um card, em um stat
  card, em uma lista de descrição): um skeleton no primeiro carregamento; ao
  atualizar, o que já está na tela continua ali, esmaecido sob um spinner, para
  a página não pular. O estado vazio diz o que falta e como adicionar o
  primeiro item; os erros dizem o que falhou e oferecem Tentar novamente.
- **Nada de estilizar à mão as partes do kit**: nada de cores, tamanhos ou
  espaçamentos por cima dos componentes. A marcação que você mesmo escreve
  entre eles usa os tokens (`var(--space-4)`, `var(--fg-2)`; veja
  [Temas e densidade](theming.md)).
- **Consulte as props, nunca chute**: o `llms.txt` lista os componentes, e o
  arquivo de cada um em `docs/components/` traz as props, os eventos, os slots
  e os tipos dele (o `COMPONENTS.md` reúne tudo de uma vez); o playground
  mostra cada componente em todos os estados, com o código.
