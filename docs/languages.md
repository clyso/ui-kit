# Languages

The kit's own words — a select's "Clear", a table's empty state, what a
screen reader hears on a close button — come from a **locale**. English is
built in; an app that shows another language gives the kit that language
once, at its root.

## Choosing the language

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

Each language is a module of its own: an app takes only the ones it
imports. Dates and numbers follow the locale's `code` (`de`: 14.12.2026,
1.234,5). With no locale set, the words are English and dates and numbers
are written in the browser's language.

To switch at run time, bind the provider's `locale` to a value the app
changes — `CLanguagePicker` in the header picks it:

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

An app with no `CConfigProvider` at its root calls `setLocale(de)` once.
A provider with `target="self"` and a `locale` of its own gives a part of
the page another language.

## Changing some words

A prop that names a word (`clearLabel`, `emptyText`) changes it for one
component. For the whole app, `extendLocale` changes words in a locale and
keeps the rest:

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## In a component of the kit

Every word a component shows or reads out is in its section of the
English locale, `src/i18n/en/` (`select`, `dataTable`; `common` for the
words many share, each in one meaning). The component reads it with
`useLocale()`; the prop that names the word stays, `undefined` by default,
and wins when given:

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

A word with a number is a function: `(count: number) => string`, so each
language words it its own way; `plural(code, count, forms)` picks the form
by the language's rules. A date or a number the component writes uses
`useLocaleCode()`: the app's language, or the browser's while it set none.
Each key has a comment saying where the word shows: it is what a
translator reads.
