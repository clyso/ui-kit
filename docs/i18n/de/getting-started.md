# Erste Schritte

`@clyso/ui-kit` ist die Vue-3-Komponentenbibliothek des CLYSO-Designsystems.
Sie hat eine einzige Peer-Abhängigkeit, Vue 3.5.3 oder neuer, und kein
UI-Framework darunter.

## Installation

```bash
yarn add -E @clyso/ui-kit@alpha
```

Solange sich das Kit in der Alphaphase befindet, installieren Sie es über den
Tag `alpha` und legen die genaue Version fest (`-E`; mit npm
`npm install -E @clyso/ui-kit@alpha`): Sonst kommt die nächste Alpha, die
vielleicht eine Prop umbenennt, ungefragt mit.

## Einrichtung

Importieren Sie das Stylesheet einmal, am Einstiegspunkt der Anwendung. Es
enthält die Textschriften (die Überschriftenschrift stellt Ihre App, siehe
[Designs und Dichte](theming.md#die-überschriftenschrift)), die Farbpalette für alle drei Designs, die
Dichteskala und die Tokens der Komponenten.

```ts
// main.ts
import { createApp } from 'vue';
import '@clyso/ui-kit/styles.css';
import App from './App.vue';

createApp(App).mount('#app');
```

Umschließen Sie die Anwendung mit `CConfigProvider`. Er setzt `data-theme` und
`data-density` auf `<html>`. So übernimmt jede Komponente das Design, auch die
außerhalb Ihres Komponentenbaums gerenderten wie Modals und Tooltips.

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

Ohne Props stellt er die gespeicherte Wahl des Besuchers wieder her oder folgt
dem System: Mehr Kontrast bedeutet `hc`, der Dunkelmodus `dark`, sonst
`light`.

## Eine Komponente verwenden

Jede Komponente ist ein benannter Export. Importieren Sie nur, was eine Datei
verwendet:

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

Schaltflächen, die navigieren, erhalten `to` (`RouterLink` von vue-router, der
Router muss also installiert sein) oder `href`.

## Templates typprüfen

Aktivieren Sie mit `vue-tsc` die Option `strictTemplates` in der
`tsconfig.app.json` der App: Eine falsch geschriebene Prop (`nowrap` statt
`wrap`) ist dann ein Fehler statt eines Attributs, das stillschweigend nichts
bewirkt.

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

Eine Komponente nimmt auch die nativen Attribute und Listener des Elements an,
bei dem diese ankommen: `id`, `aria-label`, `autocomplete` bei einem `CInput`,
`@focus`. Ihr Abschnitt in `COMPONENTS.md` nennt dieses Element.
`dataAttributes` lässt `data-*` durch, bei den Komponenten des Kits wie bei
einfachen Elementen.

## Server-Rendering

Das Kit rendert auf dem Server (Nuxt, Vite SSR). Jede Komponente importiert ihr
eigenes CSS, das Node nicht lädt. Deshalb bindet der Server-Build das Kit selbst
ein, statt es Node zu überlassen, wie bei Vuetify:

```ts
// vite.config.ts
export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
```

Was nur im Browser geht, wartet, bis die Seite da ist: Das Terminal lädt xterm und
dessen Stylesheet erst, wenn es eingehängt ist.

## Wo Sie nachschlagen können

- **Der Playground** (`yarn dev` in diesem Repository) zeigt jede Komponente
  in jedem Zustand, mit dem Code zu jedem Beispiel. Design und Dichte wechseln
  Sie in seiner Kopfzeile.
- **`COMPONENTS.md`** listet jede Komponente mit ihren Props, Events und Slots
  sowie jeden Icon-Namen; `docs/components/` enthält dasselbe, eine Datei pro
  Komponente. Beide werden aus den Quellen erzeugt und sind daher nie veraltet.
  Verweisen Sie den Assistenten Ihres Editors auf `llms.txt`: die Regeln und
  die Liste der Komponenten, aus der er nur die Dateien der Komponenten öffnet,
  die er verwendet.
- **Die anderen Leitfäden**: [Die App-Shell](app-shell.md) (der Rahmen, in
  dem jede Konsole aufgebaut ist), [Eine Seite aufbauen](pages.md) (Rezepte
  für Listen-, Detail-, Formular- und Dashboard-Seiten),
  [Designs und Dichte](theming.md) und [Icons](icons.md).

## Zwei Vue-Apps auf einer Seite

IDs stammen aus `useId()` von Vue, dessen Zähler pro App läuft. Zwei auf
derselben Seite eingehängte Apps erzeugen dieselben IDs, und ein `<label for>`
kann am Ende auf das falsche Eingabefeld zeigen. Wenn Sie mehr als eine App
einhängen, etwa um ein Widget in die Seite eines anderen einzubetten, geben Sie
jeder ein eigenes Präfix:

```ts
app.config.idPrefix = 'chorus';
```
