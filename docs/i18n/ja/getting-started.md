# はじめに

`@clyso/ui-kit`は、CLYSOデザインシステムのVue 3コンポーネントライブラリです。ピア依存関係はVue 3.5.3以降の1つだけで、ベースとなるUIフレームワークは使っていません。

## インストール

```bash
yarn add -E @clyso/ui-kit@alpha
```

キットがアルファ版の間は、`alpha`タグからインストールし、バージョンを厳密に固定してください（`-E`。npmの場合は`npm install -E @clyso/ui-kit@alpha`）。固定しておかないと、プロパティ名が変わっているかもしれない次のアルファ版が、知らないうちに入ってしまいます。

## セットアップ

スタイルシートは、アプリのエントリーポイントで一度だけインポートします。このスタイルシートには、本文用のフォント（見出し用のフォントはアプリ側で用意します。[テーマと表示密度](theming.md#見出しのフォント)を参照してください）、3つのテーマすべてのカラーパレット、表示密度のスケール、コンポーネント単位のデザイントークンが含まれています。

```ts
// main.ts
import { createApp } from 'vue';
import '@clyso/ui-kit/styles.css';
import App from './App.vue';

createApp(App).mount('#app');
```

アプリ全体を`CConfigProvider`で囲みます。`CConfigProvider`は`<html>`に`data-theme`と`data-density`を設定し、すべてのコンポーネントはこの属性からテーマを受け取ります。モーダルやツールチップのように、アプリのコンポーネントツリーの外に描画されるものも同じです。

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

プロパティを指定しない場合は、ユーザーが保存した選択を復元し、保存されていなければシステムの設定に従います。システムでコントラストを上げる設定になっていれば`hc`、ダークモードなら`dark`、それ以外は`light`になります。

## コンポーネントを使う

コンポーネントはすべて名前付きエクスポートで提供されています。各ファイルでは、そのファイルで使うものだけをインポートします。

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

ページを移動するボタンには、`to`または`href`を指定します。`to`はvue-routerの`RouterLink`を使うため、ルーターをインストールしておく必要があります。

## テンプレートの型チェック

`vue-tsc`を使っている場合は、アプリの`tsconfig.app.json`で`strictTemplates`を有効にしてください。こうしておくと、プロパティ名のつづり間違い（`wrap`のつもりで`nowrap`と書くなど）が、何も起きない属性として黙って通ることはなく、エラーになります。

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

コンポーネントには、属性の渡り先となる要素のネイティブ属性やリスナーも指定できます。たとえば`id`、`aria-label`、`CInput`の`autocomplete`、`@focus`などです。どの要素に渡るかは、`COMPONENTS.md`のそのコンポーネントのセクションに書かれています。`dataAttributes`を指定すると、キットのコンポーネントでも通常の要素でも、`data-*`属性がエラーにならなくなります。

## サーバーサイドレンダリング

キットはサーバーでも描画できます（Nuxt、Vite SSR）。各コンポーネントは自身のCSSをインポートしますが、NodeはこのCSSを読み込みません。そのため、Vuetifyと同じように、キットをNodeに任せずサーバービルドに取り込むよう設定します。

```ts
// vite.config.ts
export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
```

ブラウザーでしかできない処理は、ページがブラウザーで表示されるまで待ってから行われます。たとえばターミナルは、マウントされた時点でxtermとそのスタイルシートを読み込みます。

## 情報の探し方

- **プレイグラウンド**：このリポジトリで`yarn dev`を実行すると開きます。すべてのコンポーネントをあらゆる状態で確認でき、例ごとにコードも見られます。テーマと表示密度はヘッダーで切り替えられます。
- **`COMPONENTS.md`**：すべてのコンポーネントのプロパティ、イベント、スロットと、すべてのアイコン名が載っています。`docs/components/`にも同じ内容が、コンポーネントごとに1ファイルずつあります。どちらもソースから生成されるので、内容が古くなることはありません。エディターのAIアシスタントには`llms.txt`を読ませてください。ルールとコンポーネントの一覧が書かれており、アシスタントはそこから、使うコンポーネントのファイルだけを開きます。
- **その他のガイド**：[アプリシェル](app-shell.md)（すべてのコンソールの土台となる枠組み）、[ページの作り方](pages.md)（一覧、詳細、フォーム、ダッシュボードの各ページのレシピ）、[テーマと表示密度](theming.md)、[アイコン](icons.md)。

## 1つのページに2つのVueアプリを置く場合

IDはVueの`useId()`で生成され、そのカウンターはアプリごとに別々です。そのため、同じページに2つのアプリをマウントすると同じIDが生成され、`<label for>`が別の入力欄を指してしまうことがあります。ほかのサイトのページにウィジェットを埋め込む場合など、複数のアプリをマウントするときは、アプリごとに異なるプレフィックスを指定してください。

```ts
app.config.idPrefix = 'chorus';
```
