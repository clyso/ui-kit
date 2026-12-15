# O shell do app

Todo console da CLYSO é montado do mesmo jeito: um `CConfigProvider` em
volta do app, um `CLayout` dentro dele e os slots do layout preenchidos com
as barras do kit. Monte essa estrutura uma vez só, no `App.vue`; as páginas
preenchem apenas o meio.

```
CConfigProvider          theme and density for everything, modals included
└─ CLayout               the frame: header, menu, page, footer, phone bars
   ├─ #header   CHeader      brand · what the app needs · theme and density
   ├─ #sidebar  CSidebar     the menu, as data
   ├─ default   RouterView   the page (see Building a page)
   ├─ #footer   CFooter      links, copyright, build
   └─ #bottombar CBottomBar  phone only: the two to five most used places
```

## O App.vue completo

```vue
<script setup lang="ts">
  import {
    CBottomBar,
    CConfigProvider,
    CDensityPicker,
    CFooter,
    CHeader,
    CLayout,
    CLogo,
    CSidebar,
    CThemePicker,
    type BottomBarItem,
    type SidebarGroup,
  } from '@clyso/ui-kit';
  import { ref } from 'vue';

  const menu: SidebarGroup[] = [
    {
      key: 'fleet',
      label: 'Fleet',
      children: [
        {
          key: 'overview',
          label: 'Overview',
          icon: 'home',
          to: '/',
          match: 'exact',
        },
        {
          key: 'clusters',
          label: 'Clusters',
          icon: 'clusters',
          to: '/clusters',
          count: 12,
        },
        { key: 'buckets', label: 'Buckets', icon: 'buckets', to: '/buckets' },
      ],
    },
    {
      key: 'account',
      pinned: true,
      children: [
        {
          key: 'settings',
          label: 'Settings',
          icon: 'settings',
          to: '/settings',
        },
      ],
    },
  ];

  const places: BottomBarItem[] = [
    {
      key: 'overview',
      label: 'Overview',
      icon: 'home',
      to: '/',
      match: 'exact',
    },
    { key: 'clusters', label: 'Clusters', icon: 'clusters', to: '/clusters' },
  ];

  // Stored by the app, so the menu stays folded across visits.
  const folded = ref(localStorage.getItem('menu-folded') === '1');

  function rememberFold(value: boolean): void {
    localStorage.setItem('menu-folded', value ? '1' : '0');
  }
</script>

<template>
  <CConfigProvider>
    <CLayout>
      <template #header>
        <CHeader>
          <template #brand>
            <CLogo
              product="Console"
              to="/"
            />
          </template>
          <template #end>
            <CThemePicker />
            <CDensityPicker />
          </template>
        </CHeader>
      </template>

      <template #sidebar>
        <CSidebar
          v-model:collapsed="folded"
          :groups="menu"
          aria-label="Main menu"
          @update:collapsed="rememberFold"
        />
      </template>

      <RouterView />

      <template #footer>
        <CFooter
          :items="[{ label: 'Imprint', href: 'https://clyso.com/imprint' }]"
        />
      </template>

      <template #bottombar>
        <CBottomBar
          :items="places"
          aria-label="Main places"
        />
      </template>
    </CLayout>
  </CConfigProvider>
</template>
```

## Para que serve cada parte

- **`CConfigProvider`** — um só, em volta de tudo. Ele coloca `data-theme` e
  `data-density` no `<html>`, e assim modais, drawers, tooltips e toasts,
  que são renderizados fora da sua árvore, também recebem o tema. Sem props,
  ele segue a escolha que o visitante salvou ou, sem ela, o sistema.
  Detalhes em [Temas e densidade](theming.md).
- **`CLayout`** — a moldura. Em uma tela larga, o header fica no topo, o
  menu à esquerda, a página ao lado dele e o footer no fim da página. Abaixo
  de 768 px, ele passa sozinho para o layout de celular: o header fica fixo,
  o menu vira um drawer aberto pelo botão ☰ do header, e o `#bottombar`
  flutua sobre a parte de baixo da tela. As páginas nunca precisam cuidar
  disso, a não ser quando têm uma barra própria presa à parte de baixo da
  tela: veja [Uma barra fixa no pé da página](#uma-barra-fixa-no-pé-da-página).
- **`CHeader`** — `#brand` (um `CLogo`), `#start` logo depois (um seletor de
  escopo ou de cluster) e `#end`, empurrado para a direita (ações, conta,
  `CThemePicker`, `CDensityPicker`). No celular, o que não cabe vai para o
  `#sheet`, que um botão ⋮ abre; o `#end` recebe `mobile` para você decidir
  o que fica.
- **`CSidebar`** — o menu como dados (`groups`), nunca como marcação. Uma
  linha com `to` é um link, e a própria rota a marca como atual; `count`
  mostra quantos itens uma página contém; os grupos `pinned` ficam no pé do
  menu. Um grupo com `collapsible` se recolhe sob o próprio título
  (`v-model:expandedKeys`; todos os grupos ficam abertos até o usuário
  fechar algum) e se abre sozinho quando uma das suas linhas passa a ser a
  página atual. A sidebar se recolhe em uma faixa de ícones
  (`v-model:collapsed`), e por isso toda linha precisa de um `icon`. Com
  `:collapsed-width="0"`, ela nunca ocupa o espaço da página: a página fica
  com a largura inteira, e o menu desliza sobre ela a partir de uma aba na
  borda e fecha de novo ao escolher um item, com um clique fora ou com Esc.
- **`CFooter`** — links e a linha de metadados (copyright, versão). Use
  `centered` em uma página sem menu.
- **`CBottomBar`** — só no celular, de dois a cinco lugares. Todo o resto
  fica no drawer do menu.

## O que não precisa de configuração

- **Toasts**: chame `useToast()` em qualquer lugar — em uma página, em uma
  store — e a pilha aparece no canto superior direito, abaixo do header. Não
  há nenhum componente para montar.

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

  A função de renderização da `description` de um toast, assim como a de um
  diálogo do `useDialog()`, tem acesso ao router, aos componentes globais,
  aos plugins e ao `app.provide` do app: quando chamados dentro de um
  componente, `useToast()` e `useDialog()` usam o app dele. Uma store que
  pode mostrar o primeiro toast passa o contexto do app:
  `useToast(app._context)`.

  Para colocar a pilha em outro lugar, configure isso uma vez no `main.ts`:
  `configureToasts({ placement: 'bottom-right' })`. Ele aceita outro canto
  ou o meio da borda de cima ou de baixo (`top`, `bottom`); embaixo, a pilha
  fica acima da `CBottomBar` do celular.

- **Modais e drawers** são renderizados onde você os escreve (`CModal`,
  `CDrawer` com `v-model:show`) e se colocam sozinhos acima da página.
- **Celular ou não**: dentro do layout, `useLayout()` fornece `isMobile` e
  os `openSidebar` / `closeSidebar` do menu; `useViewport()` fornece
  `isMobile` em qualquer lugar.

## Um aviso para o sistema todo

Manutenção hoje à noite, uma indisponibilidade, uma licença prestes a
vencer: uma notícia que vale para todas as páginas é um `CAlert` com
`banner`, uma faixa de cantos retos que atravessa a janela inteira. Ele vai
no slot `#header`, antes do `CHeader`. O layout mede o banner junto com o
header, então o menu abaixo continua no lugar e os toasts ficam abaixo dos
dois; quando a página rola, o banner sai de vista junto com o header. No
celular, o slot do header fica fixo, e o banner também: torne-o `closable`.

```vue
<template #header>
  <CAlert
    v-if="maintenance"
    banner
    color="warning"
    title="Maintenance tonight from 22:00 to 23:00 CET"
    closable
  >
    Writes to Production pause for about 15 minutes.
  </CAlert>
  <CHeader>…</CHeader>
</template>
```

## Páginas sem o menu

Uma página à parte, sem menu (a página inicial de um produto, as
boas-vindas do primeiro acesso), é uma `CCoverPage`, renderizada na rota
dela no lugar do `CLayout` do app: o header mínimo, o conteúdo da página no
slot padrão e o footer, sobre ondas em movimento que refletem uma luz que
acompanha o ponteiro. A página de login é a `CSignInPage`, uma página de
capa com um card no meio que contém o formulário. Faça a troca pela rota, e
não com dois apps separados.

## Uma barra fixa no pé da página

No celular, a `CBottomBar` flutua sobre a parte de baixo da tela, e o
`CLayout` deixa o espaço `--layout-bottombar-room` livre abaixo da página
(mais a área segura do celular), para que o fim da página não fique
escondido atrás dela. Uma barra que a própria página fixa embaixo, como
Salvar e Descartar sob um formulário longo, ficaria atrás da barra
inferior: no celular, suba essa barra na mesma medida. `useViewport().isMobile`
diz quando fazer isso; um app sem `#bottombar` mantém `bottom: 0`.

```vue
<script setup lang="ts">
  import { CButton, CSpace, useViewport } from '@clyso/ui-kit';

  const { isMobile } = useViewport();
</script>

<template>
  <CSpace
    class="save-bar"
    :class="{ 'save-bar--phone': isMobile }"
    gap="3"
    justify="end"
  >
    <CButton type="reset">Discard</CButton>
    <CButton
      type="submit"
      variant="solid"
      >Save</CButton
    >
  </CSpace>
</template>

<style scoped>
  .save-bar {
    position: sticky;
    bottom: 0;
    padding: var(--space-3) 0;
    background: var(--bg);
    border-top: var(--bw-hair) solid var(--border);
  }

  .save-bar--phone {
    bottom: calc(
      var(--layout-bottombar-room) + env(safe-area-inset-bottom, 0px)
    );
  }
</style>
```

## Regras

- Um `CConfigProvider` e um `CLayout` por app; nunca um segundo layout
  dentro de uma página.
- O menu é o mapa do app: toda página de primeiro nível tem uma linha, e as
  linhas são substantivos (“Clusters”, não “Gerenciar clusters”), com
  maiúscula só na primeira palavra.
- O header contém o que é sempre relevante (escopo, conta, tema). As ações
  de uma página vão no `CPageHeader` dela, nunca na barra superior.
- Não construa à mão o que o shell já oferece: nada de barra superior, menu
  lateral, drawer de celular, contêiner de toasts ou seletor de tema
  próprios.

A seguir: [Montando uma página](pages.md).
