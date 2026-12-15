# Lingue

Le parole proprie del kit, come il “Cancella” di un select, lo stato vuoto
di una tabella o quello che uno screen reader legge su un pulsante di chiusura,
vengono da un **locale**. L’inglese è incluso; un’app che mostra un’altra
lingua la passa al kit una sola volta, alla radice.

## Scegliere la lingua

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

Ogni lingua è un modulo a sé: un’app include solo quelle che importa. Date e
numeri seguono il `code` del locale (`de`: 14.12.2026, 1.234,5). Senza un
locale impostato, le parole sono in inglese e date e numeri sono scritti nella
lingua del browser.

Per cambiarla durante l’esecuzione, collega la prop `locale` del provider a un
valore che l’app modifica; nell’intestazione la sceglie `CLanguagePicker`:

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

Un’app senza `CConfigProvider` alla radice chiama `setLocale(de)` una sola
volta. Un provider con `target="self"` e un proprio `locale` dà a una parte
della pagina un’altra lingua.

## Cambiare alcune parole

Una prop che indica una parola (`clearLabel`, `emptyText`) la cambia per un
solo componente. Per tutta l’app, `extendLocale` cambia alcune parole di un
locale e mantiene le altre:

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## In un componente del kit

Ogni parola che un componente mostra o fa leggere si trova nella sua sezione
del locale inglese, `src/i18n/en/` (`select`, `dataTable`; `common` per le
parole condivise da molti, ciascuna con un solo significato). Il componente la
legge con `useLocale()`; la prop che indica la parola resta, `undefined` per
impostazione predefinita, e ha la precedenza quando viene passata:

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

Una parola con un numero è una funzione: `(count: number) => string`, così ogni
lingua la formula a modo suo; `plural(code, count, forms)` sceglie la forma
secondo le regole della lingua. Una data o un numero scritti dal componente
usano `useLocaleCode()`: la lingua dell’app, o quella del browser finché l’app
non ne ha impostata una. Ogni chiave ha un commento che dice dove compare la
parola: è quello che legge chi traduce.
