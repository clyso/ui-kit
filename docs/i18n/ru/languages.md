# Языки

Собственные слова библиотеки — «Очистить» в поле выбора, пустое состояние
таблицы, то, что скринридер произносит на кнопке закрытия, — берутся из
**локали**. Английская локаль встроена; если приложение показывает другой
язык, оно один раз передаёт этот язык библиотеке в своём корне.

## Выбор языка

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

Каждый язык — отдельный модуль, и в приложение попадают только те, что оно
импортирует. Даты и числа форматируются по `code` локали (для `de`:
14.12.2026, 1.234,5). Если локаль не задана, слова выводятся по-английски,
а даты и числа — по правилам языка браузера.

Чтобы переключать язык на лету, привяжите `locale` провайдера к значению,
которое меняет приложение, а выбирать это значение будет `CLanguagePicker`
в хедере:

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

Приложение без `CConfigProvider` в корне один раз вызывает `setLocale(de)`.
Провайдер с `target="self"` и своим `locale` переводит на другой язык часть
страницы.

## Замена отдельных слов

Проп, который задаёт слово (`clearLabel`, `emptyText`), меняет его в одном
компоненте. Для всего приложения есть функция `extendLocale`: она меняет
указанные слова в локали, а остальные оставляет как есть:

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## В компоненте библиотеки

Каждое слово, которое компонент показывает или озвучивает, хранится в его
разделе английской локали в `src/i18n/en/` (`select`, `dataTable`; слова,
общие для многих компонентов, — в `common`, и каждое там только в одном
значении). Компонент читает слова через `useLocale()`. Проп, который задаёт
слово, остаётся: по умолчанию он `undefined`, а если передан, то имеет
приоритет:

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

Слово с числом — это функция `(count: number) => string`, чтобы каждый язык
мог выразить его по-своему; `plural(code, count, forms)` выбирает форму по
правилам языка. Даты и числа компонент форматирует через `useLocaleCode()`:
он возвращает язык приложения, а пока приложение язык не задало — язык
браузера. У каждого ключа есть комментарий о том, где показывается слово:
именно его читает переводчик.
