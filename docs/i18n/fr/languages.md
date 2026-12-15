# Langues

Les textes propres au kit (le « Effacer » d’une liste déroulante, l’état vide
d’un tableau, ce qu’entend un lecteur d’écran sur un bouton de fermeture)
viennent d’une **locale**. L’anglais est intégré ; une application affichée
dans une autre langue donne cette langue au kit une seule fois, à sa racine.

## Choisir la langue

```vue
<script setup lang="ts">
  import { CConfigProvider } from '@clyso/ui-kit';
  import { de } from '@clyso/ui-kit/i18n/de';
</script>

<template>
  <CConfigProvider :locale="de">
    <App />
  </CConfigProvider>
</template>
```

Chaque langue est un module à part : une application n’embarque que celles
qu’elle importe. Les dates et les nombres suivent le `code` de la locale
(`de` : 14.12.2026, 1.234,5). Sans locale définie, les textes sont en anglais,
et les dates et les nombres s’écrivent dans la langue du navigateur.

Pour changer de langue à l’exécution, liez la `locale` du provider à une valeur
que l’application modifie ; un `CLanguagePicker` dans le header permet de la
choisir :

```vue
<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CConfigProvider, CLanguagePicker, en } from '@clyso/ui-kit';
  import { de } from '@clyso/ui-kit/i18n/de';

  const LOCALES = { en, de };
  const language = ref<keyof typeof LOCALES>('en');
  const locale = computed(() => LOCALES[language.value]);
</script>

<template>
  <CConfigProvider :locale="locale">
    <CLanguagePicker
      v-model="language"
      :languages="Object.keys(LOCALES)"
    />
  </CConfigProvider>
</template>
```

Une application sans `CConfigProvider` à sa racine appelle `setLocale(de)` une
seule fois. Un provider avec `target="self"` et sa propre `locale` donne une
autre langue à une partie de la page.

## Modifier certains textes

Une prop qui désigne un texte (`clearLabel`, `emptyText`) le modifie pour un
seul composant. Pour toute l’application, `extendLocale` modifie des textes
d’une locale et conserve les autres :

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## Dans un composant du kit

Chaque texte qu’un composant affiche ou fait annoncer se trouve dans sa section
de la locale anglaise, `src/i18n/en/` (`select`, `dataTable` ; `common` pour
les textes partagés par plusieurs composants, chacun avec un seul sens). Le
composant le lit avec `useLocale()` ; la prop qui désigne le texte reste,
`undefined` par défaut, et l’emporte quand elle est fournie :

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

Un texte qui contient un nombre est une fonction, `(count: number) => string`,
pour que chaque langue le formule à sa façon ; `plural(code, count, forms)`
choisit la forme selon les règles de la langue. Une date ou un nombre écrit par
le composant utilise `useLocaleCode()` : la langue de l’application, ou celle du
navigateur tant que l’application n’en a défini aucune. Chaque clé porte un
commentaire qui indique où le texte apparaît : c’est ce que lit le traducteur.
