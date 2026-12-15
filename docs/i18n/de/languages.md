# Sprachen

Die eigenen Wörter des Kits – „Leeren“ bei einem Select, der leere Zustand
einer Tabelle, was ein Screenreader bei einer Schließen-Schaltfläche vorliest –
stammen aus einem **Locale**. Englisch ist eingebaut; eine App in einer
anderen Sprache übergibt dem Kit diese Sprache einmal, an ihrer Wurzel.

## Die Sprache wählen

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

Jede Sprache ist ein eigenes Modul: Eine App erhält nur die, die sie
importiert. Datums- und Zahlenformate folgen dem `code` des Locales (`de`:
14.12.2026, 1.234,5). Ist kein Locale gesetzt, sind die Wörter englisch, und
Datumsangaben und Zahlen werden in der Sprache des Browsers geschrieben.

Um zur Laufzeit zu wechseln, binden Sie `locale` des Providers an einen Wert,
den die App ändert – `CLanguagePicker` in der Kopfzeile wählt ihn:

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

Eine App ohne `CConfigProvider` an ihrer Wurzel ruft einmal `setLocale(de)`
auf. Ein Provider mit `target="self"` und einem eigenen `locale` gibt einem
Teil der Seite eine andere Sprache.

## Einzelne Wörter ändern

Eine Prop, die ein Wort benennt (`clearLabel`, `emptyText`), ändert es für eine
Komponente. Für die ganze App ändert `extendLocale` Wörter in einem Locale und
behält den Rest:

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## In einer Komponente des Kits

Jedes Wort, das eine Komponente anzeigt oder vorliest, steht in ihrem
Abschnitt des englischen Locales, `src/i18n/en/` (`select`, `dataTable`;
`common` für Wörter, die viele gemeinsam nutzen, jedes in einer Bedeutung).
Die Komponente liest es mit `useLocale()`; die Prop, die das Wort benennt,
bleibt bestehen, standardmäßig `undefined`, und hat Vorrang, wenn sie
angegeben ist:

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

Ein Wort mit einer Zahl ist eine Funktion: `(count: number) => string`, damit
jede Sprache es auf ihre Weise formuliert; `plural(code, count, forms)` wählt
die Form nach den Regeln der Sprache. Ein Datum oder eine Zahl, die die
Komponente schreibt, verwendet `useLocaleCode()`: die Sprache der App oder die
des Browsers, solange die App keine gesetzt hat. Jeder Schlüssel hat einen
Kommentar, der sagt, wo das Wort erscheint: Ihn liest ein Übersetzer.
