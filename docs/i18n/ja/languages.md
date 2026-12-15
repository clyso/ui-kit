# 言語

キット自身が表示する言葉（セレクトの「クリア」、テーブルの空の状態、閉じるボタンでスクリーンリーダーが読み上げる名前など）は、**ロケール**から取得されます。英語は最初から組み込まれています。ほかの言語で表示するアプリでは、ルートで一度だけ、その言語をキットに渡します。

## 言語の選択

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

言語はそれぞれ独立したモジュールになっているので、アプリにはインポートした言語だけが含まれます。日付と数値の表記はロケールの`code`に従います（`de`なら14.12.2026、1.234,5）。ロケールを設定しない場合、言葉は英語になり、日付と数値はブラウザーの言語で表記されます。

実行中に言語を切り替えるには、プロバイダーの`locale`を、アプリ側で変更する値にバインドします。その値は、ヘッダーに置いた`CLanguagePicker`で選択できます。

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

ルートに`CConfigProvider`がないアプリでは、`setLocale(de)`を一度呼び出します。`target="self"`と独自の`locale`を指定したプロバイダーを使うと、ページの一部だけを別の言語にできます。

## 一部の言葉を変える

言葉を指定するプロパティ（`clearLabel`、`emptyText`）を使うと、1つのコンポーネントだけ言葉を変えられます。アプリ全体で変えるには`extendLocale`を使います。ロケールの一部の言葉だけを変え、残りはそのまま使えます。

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## キットのコンポーネントでの扱い

コンポーネントが表示したり読み上げたりする言葉は、すべて英語ロケール`src/i18n/en/`の、そのコンポーネントのセクションにあります（`select`、`dataTable`など。多くのコンポーネントで共通の言葉は`common`にあり、それぞれ1つの意味だけで使います）。コンポーネントはこの言葉を`useLocale()`で読み込みます。言葉を指定するプロパティは残しておき、デフォルトを`undefined`にして、指定された場合はそちらを優先します。

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

数を含む言葉は`(count: number) => string`という関数にし、言語ごとに独自の言い回しができるようにします。`plural(code, count, forms)`を使うと、その言語の規則に従って語形を選べます。コンポーネントが日付や数値を表記するときは`useLocaleCode()`を使います。返るのはアプリの言語で、アプリが言語を設定していない間はブラウザーの言語です。各キーには、その言葉がどこに表示されるかを説明するコメントを付けます。翻訳者が読むのはこのコメントです。
