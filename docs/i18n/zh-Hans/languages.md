# 语言

组件库自带的文字，例如选择器中的“清除”、表格的空状态、屏幕阅读器在关闭按钮上读出的内容，都来自**语言包**（locale）。英文是内置的；如果应用要显示其他语言，只需在根组件处为组件库指定一次该语言。

## 选择语言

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

每种语言都是一个独立的模块：应用只会打包自己导入的语言。日期和数字的格式遵循语言包的 `code`（`de`：14.12.2026、1.234,5）。没有设置语言包时，文字为英文，日期和数字按浏览器的语言显示。

要在运行时切换语言，把 provider 的 `locale` 绑定到一个由应用修改的值上，再在顶栏中放一个 `CLanguagePicker` 来选择：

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

如果应用根部没有 `CConfigProvider`，就调用一次 `setLocale(de)`。带有 `target="self"` 和自己的 `locale` 的 provider 可以让页面的某一部分使用另一种语言。

## 修改部分文字

用于设置文字的 prop（`clearLabel`、`emptyText`）只修改单个组件中的文字。要修改整个应用中的文字，可以用 `extendLocale` 改写语言包中的部分文字，其余的保持不变：

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## 在组件库的组件中

组件显示或读出的每一段文字，都写在英文语言包 `src/i18n/en/` 中该组件对应的部分（`select`、`dataTable`；多个组件共用的文字放在 `common` 中，每个词只对应一种含义）。组件通过 `useLocale()` 读取文字；用于设置这段文字的 prop 仍然保留，默认值为 `undefined`，传入时优先于语言包：

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

带数字的文字写成函数：`(count: number) => string`，这样每种语言都能按自己的语法来表达；`plural(code, count, forms)` 会按该语言的规则选择对应的词形。组件中显示的日期或数字使用 `useLocaleCode()` 获取语言：即应用设置的语言，应用未设置时则为浏览器的语言。每个键都附有注释，说明这段文字显示在哪里，供译者参考。
