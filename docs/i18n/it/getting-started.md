# Per iniziare

`@clyso/ui-kit` è la libreria di componenti Vue 3 del design system CLYSO. Ha
una sola dipendenza peer, Vue 3.5.3 o successivo, e nessun framework UI
sottostante.

## Installazione

```bash
yarn add -E @clyso/ui-kit@alpha
```

Finché il kit è in alpha, installalo dal tag `alpha` e fissa la versione
esatta (`-E`; con npm, `npm install -E @clyso/ui-kit@alpha`): altrimenti
l’alpha successiva, che può rinominare una prop, arriva da sola.

## Configurazione

Importa il foglio di stile una sola volta, nel punto di ingresso
dell’applicazione. Contiene i font del testo (il font dei titoli è quello
della tua app, vedi [Temi e densità](theming.md)), la palette dei tre temi, la
scala di densità e i token dei componenti.

```ts
// main.ts
import { createApp } from 'vue';
import '@clyso/ui-kit/styles.css';
import App from './App.vue';

createApp(App).mount('#app');
```

Racchiudi l’applicazione in `CConfigProvider`. Imposta `data-theme` e
`data-density` su `<html>`: così ogni componente riceve il tema, compresi
quelli mostrati fuori dal tuo albero di componenti, come le finestre modali
e i tooltip.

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

Senza prop ripristina la scelta salvata del visitatore, oppure segue il
sistema: con la richiesta di più contrasto `hc`, con la modalità scura `dark`,
altrimenti `light`.

## Usare un componente

Ogni componente è un export con nome. Importa solo quello che un file usa:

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

I pulsanti che portano a un’altra pagina accettano `to` (il `RouterLink` di
vue-router, quindi il router deve essere installato) oppure `href`.

## Controllo dei tipi nei template

Con `vue-tsc`, attiva `strictTemplates` nel `tsconfig.app.json` dell’app: una
prop scritta male (`nowrap` invece di `wrap`) diventa un errore, invece di un
attributo che non fa nulla senza avvisare.

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

Un componente accetta anche gli attributi e i listener nativi dell’elemento a
cui arrivano: `id`, `aria-label`, `autocomplete` su un `CInput`, `@focus`. La
sua sezione in `COMPONENTS.md` indica quell’elemento. `dataAttributes` lascia
passare `data-*`, sui componenti del kit come sugli elementi semplici.

## Rendering lato server

Il kit funziona anche con il rendering lato server (Nuxt, Vite SSR). Ogni
componente importa il proprio CSS, che Node non carica, quindi la build del
server include il kit invece di lasciarlo a Node, come per Vuetify:

```ts
// vite.config.ts
export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
```

Quello che solo un browser sa fare aspetta di essere nella pagina: il terminale
carica xterm e il suo foglio di stile solo dopo il montaggio.

## Dove trovare le informazioni

- **Il playground** (`yarn dev` in questo repository) mostra ogni componente
  in ogni stato, con il codice di ogni esempio. Cambia tema e densità nella
  sua intestazione.
- **`COMPONENTS.md`** elenca ogni componente con le sue prop, i suoi eventi e
  i suoi slot, e il nome di ogni icona; `docs/components/` contiene lo stesso,
  un file per componente. Entrambi sono generati dai sorgenti, quindi sono
  sempre aggiornati. Fai leggere `llms.txt` all’assistente del tuo editor: contiene le
  regole e l’elenco dei componenti, da cui apre solo i file di quelli che usa.
- **Le altre guide**: [La struttura dell’app](app-shell.md) (la cornice in cui
  è costruita ogni console), [Creare una pagina](pages.md) (ricette per pagine
  di elenco, di dettaglio, di modulo e dashboard), [Temi e densità](theming.md)
  e [Icone](icons.md).

## Due app Vue nella stessa pagina

Gli id vengono da `useId()` di Vue, il cui contatore è per app. Due app
montate nella stessa pagina generano gli stessi id, e un `<label for>` può
finire per puntare al campo sbagliato. Se monti più di un’app, ad esempio
per inserire un widget nella pagina di qualcun altro, dai a ciascuna un
prefisso diverso:

```ts
app.config.idPrefix = 'chorus';
```
