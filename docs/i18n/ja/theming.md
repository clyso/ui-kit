# テーマと表示密度

テーマは`light`、`dark`、`hc`（ハイコントラスト）の3つ、表示密度は`compact`、`cozy`、`comfortable`の3つです。どちらもコンポーネントのプロパティではなく、祖先要素の属性として設定します。コンポーネントはその結果として決まるCSS変数を読むだけで、どのテーマが有効なのかを知ることはありません。

## どこからでも変更する

```ts
import { useDensity, useTheme } from '@clyso/ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // remembered for the next visit
resetTheme(); // forget the choice and follow the system again
setDensity('compact');
```

`theme`と`density`は読み取り専用です。直接書き込むと、保存された選択が無視され、スコープ付きのプロバイダーとも競合するので、セッターを使ってください。

## 読み込み時にライトテーマが一瞬表示されるのを防ぐ

テーマはアプリの起動時に設定されます。そのため、システムがダークモードの場合や、ダークを選んで保存してある場合は、最初に一瞬ライトテーマが表示されてしまいます。`themeScript()`は、アプリの実行前に`<html>`へテーマと表示密度を設定する小さなスクリプトを返します。設定の仕方はキットと同じで、同じ保存済みの選択を読み、選択がなければシステムの設定に従います。このスクリプトはページの`<head>`の先頭に置きます。Viteの場合は次のようにします。

```ts
// vite.config.ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { themeScript } from '@clyso/ui-kit/theme-script';

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'theme-script',
      transformIndexHtml: () => [
        { tag: 'script', children: themeScript(), injectTo: 'head-prepend' },
      ],
    },
  ],
});
```

スクリプトの中身はコピーせず、パッケージから読み込んでください。そうすれば、キットのストレージキーやテーマと常に一致します。インラインスクリプトを禁止するContent Security Policyを使っている場合は、このスクリプトのハッシュかnonceが必要です。

## ページの一部だけを別のテーマにする

ライトのページの中にダークなパネルを置く場合や、`<html>`に手を加えられない場所にウィジェットを埋め込む場合は、次のようにします。

```vue
<CConfigProvider theme="dark" target="self">
  <Panel />
</CConfigProvider>
```

## 表示密度で変わるもの

`md`のコントロール（ボタン、入力欄）の高さは、`compact`、`cozy`、`comfortable`でそれぞれ30px、36px、44pxになり、パディング、テーブルの行、テキストもそれに合わせて変わります。ボタンの`sm`、`lg`、`touch`のような固定サイズは、どの表示密度でも変わりません。

## 独自のマークアップにスタイルを付ける

コンポーネントと同じデザイントークンを読むだけで、独自のマークアップも、すべてのテーマと表示密度に自動的に追従します。

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

色やサイズを直接書かないでください。必要な値にトークンがない場合、それはデザインシステムの不足です。ハードコードせずに報告してください。

よく使うトークンは次のとおりです。

| 用途       | トークン                                                                   |
| ---------- | -------------------------------------------------------------------------- |
| テキスト   | `--fg-1`（主要）、`--fg-2`（本文）、`--fg-3`（控えめ）                     |
| 背景       | `--bg`（ページ）、`--card-bg`、`--bg-deep`                                 |
| 線         | `--border`、`--card-border`、`--line`                                      |
| ステータス | `--success`、`--warning`、`--error`、`--info`と、それぞれの`-ink`、`-tint` |
| 余白       | `--space-1` … `--space-12`（4px刻み）                                      |
| 表示密度   | `--d-input-h`、`--d-text-base`、`--d-cell-py`、`--d-cell-px`               |
| 文字       | `--font-sans`、`--font-mono`、`--fs-xs` … `--fs-h1`                        |

全一覧は、デザインシステムからコピーした`src/tokens/colors_and_type.css`にあります。

## 見出しのフォント

見出し（`CTitle`、`--font-display`）にはNeueMachina（Pangram PangramのPP Neue Machina）を使います。これは有料フォントなので、キットはフォント名を指定するだけで、フォントファイルは同梱していません。ライセンスを持っているアプリでは、woff2ファイルをアプリのアセットに置き、キットが指定する名前で一度だけ宣言します。

```css
@font-face {
  font-family: 'NeueMachina';
  font-weight: 400 700;
  font-display: swap;
  src: url('./fonts/NeueMachina.woff2') format('woff2');
}
```

宣言しない場合、見出しはキットに同梱されているNoto Sansで表示されます。

## スタイルシートがページに設定するもの

`@clyso/ui-kit/styles`には、コンポーネントだけでなくデザインシステムの基本スタイルも含まれており、その影響はコンポーネントの外にも及びます。

| 内容                                                                                     | 対象                                 |                                                                                                   |
| ---------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------- |
| フォント、文字サイズと行の高さ、文字色、背景                                             | `html`、`body`                       | デザインシステムのテキストとページのスタイル                                                      |
| `box-sizing: border-box`、ページの周りの余白なし                                         | すべての要素、`body`                 | ボックスの大きさにパディングと枠線を含めます。`content-box`が必要な部分には、その要素に指定します |
| 見出し用のフォント、太さ、マージン／本文用のフォントとマージン                           | `h1`–`h5`／`p`／`code`、`kbd`、`pre` |                                                                                                   |
| リンクの色（下線なし）                                                                   | `a`                                  |                                                                                                   |
| テーマの色に合わせた細いスクロールバー                                                   | すべての要素                         | Windowsの標準のスクロールバーは幅17px                                                             |
| `prefers-reduced-motion: reduce`のとき、アニメーションとトランジションを一瞬で終わらせる | アプリ独自の要素も含むすべての要素   | デザインシステムがすべての製品に求めている                                                        |
| プレフィックスのない変数：`--primary`、`--bg`、`--fg-1`、`--space-4`…                    | `:root`                              | デザインシステム自身の名前                                                                        |

アプリ独自のルールのほうが詳細度が高ければ、これらすべてよりも優先されます。たとえば`a`よりも`.article a { … }`が優先されます。動きを減らす設定のユーザーにも続ける必要がある動き（スピナーの回転など）は、`CSpinner`と同じように、独自の`prefers-reduced-motion`ブロックの中で`!important`を付けて長さを指定します。このルールのもとではトランジションが実行されないので、`transitionend`も発生しません。トランジションの終了を待つアプリのコードは、Vueの`<Transition>`と同じように、要素の`transition-duration`が`0s`の場合にも処理を進めるようにしてください。`animationend`は引き続き発生します。デザインシステムの変数と同じ名前を持つアプリ独自の変数は、別の名前に変えてください。
