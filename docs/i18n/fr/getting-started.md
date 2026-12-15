# Prise en main

`@clyso/ui-kit` est la bibliothèque de composants Vue 3 du design system CLYSO.
Elle n’a qu’une seule dépendance peer, Vue 3.5.3 ou plus récent, et ne repose
sur aucun framework d’interface.

## Installation

```bash
yarn add -E @clyso/ui-kit@alpha
```

Tant que le kit est en alpha, installez-le depuis le tag `alpha` en figeant la
version exacte (`-E` ; avec npm, `npm install -E @clyso/ui-kit@alpha`) : sinon,
l’alpha suivante, qui peut renommer une prop, arrivera d’elle-même.

## Configuration

Importez la feuille de style une seule fois, au point d’entrée de
l’application. Elle contient les polices du texte (la police des titres est
celle de votre application, voir
[Thèmes et densité](theming.md#la-police-des-titres)), la palette des trois thèmes,
l’échelle de densité et les tokens des composants.

```ts
// main.ts
import { createApp } from 'vue';
import '@clyso/ui-kit/styles.css';
import App from './App.vue';

createApp(App).mount('#app');
```

Enveloppez l’application dans `CConfigProvider`. Il définit `data-theme` et
`data-density` sur `<html>` : c’est ainsi que chaque composant récupère le
thème, y compris ceux qui sont rendus en dehors de votre arbre de composants,
comme les modales et les tooltips.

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

Sans props, il rétablit le choix enregistré du visiteur ou suit le système :
un contraste renforcé donne `hc`, le mode sombre donne `dark`, sinon `light`.

## Utiliser un composant

Chaque composant est un export nommé. N’importez que ce dont le fichier a
besoin :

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

Les boutons qui naviguent acceptent `to` (le `RouterLink` de vue-router : le
routeur doit donc être installé) ou `href`.

## Vérifier les types des templates

Avec `vue-tsc`, activez `strictTemplates` dans le `tsconfig.app.json` de
l’application : une prop mal orthographiée (`nowrap` au lieu de `wrap`) devient
alors une erreur, au lieu d’un attribut qui ne fait rien sans le dire.

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

Un composant accepte aussi les attributs et les écouteurs natifs de l’élément
auquel ils parviennent : `id`, `aria-label`, `autocomplete` sur un `CInput`,
`@focus`. Sa section dans `COMPONENTS.md` indique de quel élément il s’agit.
`dataAttributes` laisse passer les `data-*`, aussi bien sur les composants du
kit que sur les éléments HTML ordinaires.

## Rendu côté serveur

Le kit fonctionne avec un rendu côté serveur (Nuxt, Vite SSR). Chaque
composant importe son propre CSS, que Node ne charge pas : le build serveur
doit donc intégrer le kit au lieu de le laisser à Node, comme pour Vuetify :

```ts
// vite.config.ts
export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
```

Ce que seul un navigateur peut faire attend la page : le terminal charge xterm
et sa feuille de style une fois monté.

## Où trouver l’information

- **Le playground** (`yarn dev` dans ce dépôt) montre chaque composant dans
  tous ses états, avec le code de chaque exemple. Changez de thème et de
  densité dans son header.
- **`COMPONENTS.md`** liste chaque composant avec ses props, ses événements et
  ses slots, ainsi que tous les noms d’icônes ; `docs/components/` contient la
  même chose, un fichier par composant. Les deux sont générés à partir des
  sources : ils ne sont donc jamais obsolètes. Indiquez `llms.txt` à
  l’assistant de votre éditeur : il y trouvera les règles et la liste des
  composants, et n’ouvrira que les fichiers de ceux qu’il utilise.
- **Les autres guides** : [La structure de l’application](app-shell.md) (le
  cadre dans lequel chaque console est construite),
  [Construire une page](pages.md) (des recettes pour les pages de liste, de
  détails, de formulaire et de tableau de bord), [Thèmes et densité](theming.md)
  et [Icônes](icons.md).

## Deux applications Vue sur une même page

Les identifiants viennent de `useId()` de Vue, dont le compteur est propre à
chaque application. Deux applications montées sur la même page génèrent les
mêmes identifiants, et un `<label for>` peut finir par pointer vers le mauvais
champ. Si vous montez plusieurs applications, par exemple pour intégrer un
widget dans la page de quelqu’un d’autre, donnez à chacune un préfixe
distinct :

```ts
app.config.idPrefix = 'chorus';
```
