# Primeiros passos

`@clyso/ui-kit` é a biblioteca de componentes Vue 3 do design system da
CLYSO. Ela tem uma única peer dependency, o Vue 3.5.3 ou mais recente, e
não usa nenhum framework de UI por baixo.

## Instalação

```bash
yarn add -E @clyso/ui-kit@alpha
```

Enquanto o kit estiver em alfa, instale pela tag `alpha` e fixe a versão
exata (`-E`; com npm, `npm install -E @clyso/ui-kit@alpha`). Sem isso, a
próxima versão alfa, que pode renomear uma prop, entra sozinha no projeto.

## Configuração

Importe a folha de estilos uma vez, no ponto de entrada do app. Ela traz as
fontes de texto (a fonte dos títulos fica por conta do seu app; veja
[Temas e densidade](theming.md#a-fonte-dos-títulos)), a paleta dos três
temas, a escala de densidade e os tokens dos componentes.

```ts
// main.ts
import { createApp } from 'vue';
import '@clyso/ui-kit/styles.css';
import App from './App.vue';

createApp(App).mount('#app');
```

Envolva o app no `CConfigProvider`. Ele define `data-theme` e
`data-density` no `<html>`, e é assim que todo componente recebe o tema,
inclusive os que são renderizados fora da sua árvore de componentes, como
modais e tooltips.

```vue
<script setup lang="ts">
  import { CConfigProvider } from '@clyso/ui-kit';
</script>

<template>
  <CConfigProvider>
    <RouterView />
  </CConfigProvider>
</template>
```

Sem props, ele restaura a escolha que o visitante salvou ou segue o
sistema: mais contraste resulta em `hc`, modo escuro em `dark` e, fora
isso, `light`.

## Usando um componente

Cada componente é uma exportação nomeada. Importe só o que o arquivo usa:

```vue
<script setup lang="ts">
  import { CButton } from '@clyso/ui-kit';
</script>

<template>
  <CButton
    variant="solid"
    icon="add"
    @click="addCluster"
  >
    Add cluster
  </CButton>
</template>
```

Botões que navegam recebem `to` (o `RouterLink` do vue-router, então o
router precisa estar instalado) ou `href`.

## Verificação de tipos nos templates

Se você usa `vue-tsc`, ative `strictTemplates` no `tsconfig.app.json` do
app. Assim, uma prop com o nome errado (`nowrap` em vez de `wrap`) vira um
erro, e não um atributo que silenciosamente não faz nada.

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

Um componente também aceita os atributos e listeners nativos do elemento ao
qual eles chegam: `id`, `aria-label`, `autocomplete` em um `CInput`,
`@focus`. A seção do componente no `COMPONENTS.md` diz qual é esse
elemento. `dataAttributes` deixa passar os `data-*`, tanto nos componentes
do kit quanto em elementos comuns.

## Renderização no servidor

O kit pode ser renderizado no servidor (Nuxt, Vite SSR). Cada componente
importa o próprio CSS, que o Node não carrega; por isso, o build do
servidor incorpora o kit em vez de deixá-lo para o Node, como se faz com o
Vuetify:

```ts
// vite.config.ts
export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
```

O que só um navegador consegue fazer espera a página chegar ao navegador: o
terminal carrega o xterm e a folha de estilos dele só depois de montado.

## Onde consultar

- **O playground** (`yarn dev` neste repositório) mostra cada componente em
  todos os estados, com o código de cada exemplo. Troque o tema e a
  densidade no header dele.
- **`COMPONENTS.md`** lista todos os componentes, com as props, os eventos e
  os slots de cada um, e todos os nomes de ícones; `docs/components/` traz o
  mesmo conteúdo, com um arquivo por componente. Os dois são gerados a
  partir do código-fonte, então nunca ficam desatualizados. Aponte o
  assistente do seu editor para o `llms.txt`: ele traz as regras e a lista
  de componentes, e a partir dela o assistente abre só os arquivos dos
  componentes que usa.
- **Os outros guias**: [O shell do app](app-shell.md) (a moldura em que
  todo console é montado), [Montando uma página](pages.md) (receitas para
  páginas de lista, de detalhes, de formulário e de dashboard),
  [Temas e densidade](theming.md) e [Ícones](icons.md).

## Dois apps Vue na mesma página

Os ids vêm do `useId()` do Vue, que mantém um contador por app. Dois apps
montados na mesma página geram os mesmos ids, e um `<label for>` pode
acabar apontando para o input errado. Se você monta mais de um app — por
exemplo, ao incorporar um widget na página de outra pessoa —, dê a cada um
um prefixo diferente:

```ts
app.config.idPrefix = 'chorus';
```
