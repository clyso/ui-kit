# APIの規約

1つの概念には、どのコンポーネントでも同じ名前を使います。キットをもとに独自のコンポーネントを作る場合も、同じ名前を使ってください。

## プロパティ

| 概念                                                                                 | 名前                                                                       |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| 開いているか閉じているか                                                             | `show`、`v-model:show`                                                     |
| 表示されるまでの待ち時間、非表示になるまでの待ち時間                                 | `showDelay`、`hideDelay`                                                   |
| 進み具合（0～100）                                                                   | `percentage`                                                               |
| 意味に応じた色：`neutral`、`primary`、`info`、`success`、`warning`、`error`          | `color`                                                                    |
| ボタンの見た目：`solid`、`outline`、`soft`、`ghost`、`link`                          | `variant`                                                                  |
| 処理の状態（ステップ、ファイルなど）                                                 | `status`                                                                   |
| 種類（ボタンやフィールドのHTMLのtype属性も含む）                                     | `type`                                                                     |
| テキストの強調：`default`、`strong`、`muted`（`CText`）                              | `tone`                                                                     |
| 画面に表示するテキスト                                                               | `label`                                                                    |
| スクリーンリーダーだけが読み上げる名前                                               | `aria-label`                                                               |
| 画面に表示される組み込みのテキスト                                                   | `…Text`：`emptyText`、`confirmText`                                        |
| スクリーンリーダーだけが読み上げる組み込みの名前                                     | `…Label`：`closeLabel`、`clearLabel`                                       |
| リストに表示するもの（ページ、タブ、ステップ、リンクなど）                           | `items`                                                                    |
| ピッカーの選択肢                                                                     | `options`                                                                  |
| レコード（行、ノード、測定値など）                                                   | `data`                                                                     |
| グラフの系列（折れ線グラフの各線、グループ化した棒グラフの各値の名前）               | `series`                                                                   |
| 時間軸に使う、各測定値の時刻（ミリ秒）                                               | `timestamps`                                                               |
| 時間軸で拡大表示している期間（`[from, to]`）                                         | `v-model:zoom`                                                             |
| 1つのカーソルを共有するグラフ（各グラフに同じ名前を指定）                            | `group`                                                                    |
| 現在の値                                                                             | `v-model`                                                                  |
| リストで選択中の項目                                                                 | `v-model:selectedKey`                                                      |
| チェックボックスでチェックした行                                                     | `checkable`、`v-model:checkedKeys`（テーブルでは`v-model:checkedRowKeys`） |
| 行ごとに独立したチェックボックス（フォルダーだけをチェックし、中身はそのままにする） | `checkStrictly`                                                            |
| 展開している行                                                                       | `v-model:expandedKeys`（テーブルでは`v-model:expandedRowKeys`）            |
| ドラッグによる項目の並べ替え（Element、Naive、Antの`draggable`と同じ）               | `draggable`                                                                |
| 見えている行だけを描画する（数千行あるとき）                                         | `virtualScroll`                                                            |
| 入力すると、一致しないものを非表示にする                                             | `filterable`                                                               |
| 入力すると、何も非表示にせずに検索する（ターミナルの出力など）                       | `searchable`                                                               |
| 入力したテキスト                                                                     | `v-model:search`                                                           |
| 独自の一致判定                                                                       | `filterMethod`                                                             |
| フィルターのコントロールの表示／選択したカテゴリー                                   | `showFilter`／`v-model:filter`                                             |
| 空の状態のテキスト／何にも一致しないフィルターのテキスト                             | `emptyText`／`noMatchText`、`noMatchDescription`                           |
| タイトルの下に表示する1行                                                            | `description`                                                              |
| 下部に表示する小さな1行                                                              | `note`                                                                     |
| 項目を並べる向き：`horizontal`、`vertical`（スタックの項目、スプリッターのパネル）   | `direction`                                                                |
| パネルのサイズ（ピクセルまたはパーセント）／その上限と下限                           | `v-model:size`／`min`、`max`                                               |
| 完全に折りたためて、また開けるパネル                                                 | `collapsible`                                                              |
| 描画する要素                                                                         | `tag`                                                                      |
| テキストを切り詰めるまでに表示する行数                                               | `lineClamp`                                                                |
| 項目のキー                                                                           | `Key`：文字列または数値                                                    |

次の5つの名前は、それぞれ1つの意味だけを持ちますが、その意味はほかの場所での意味とは異なります。

- `size`はスケール上のコンポーネントのサイズ（`sm`、`md`、`lg`）です。ただし`CUploadItem`のファイルの`size`は例外で、`File.size`と同じくバイト数を表します。
- `CModal`、`CDialog`、`CPopconfirm`の`danger`は、色ではなく動作を表します（アラートダイアログになり、「キャンセル」にフォーカスが置かれます）。破壊的な操作のボタンには、`solid`または`outline`に`color="error"`を組み合わせます（`soft`と`ghost`の場合、`error`は失敗を表す色になり、エラーのアラート内の「再試行」ボタンなどに使います）。
- `title`は見出しのテキストです。ステップ、アンカー、カード、ダイアログの見出しに使います。リスト項目のテキストは`label`です。
- `CProgress`の`steps`は数値で、バーを区切るセグメントの数を表します（Antの`Progress`と同じ）。ステップのリストは`items`です。
- `CLineChart`の`group`は文字列で、1つのカーソルを共有するグラフの名前を表します。項目のグループは`{ key, label, children }`です。

## 項目のフィールド

グループは`{ key, label, children }`です。項目には`key`と`label`があり、ステップとアンカーには`title`があります。ツリーの行の末尾に表示するテキストは`suffix`です。

## イベント

`v-model`ごとに`update:<model>`を、項目を選択したときに`select`を発行します。そのほか`clear`、`remove`、`confirm`、`cancel`があり、リストの末尾に近づいたときは`load-more`を発行します（古い行を読み込むログは`load-older`を発行し、読み込んだ行を上に追加します）。パネルの間のバーをドラッグすると`resize-start`、`resize`、`resize-end`を、パネルを折りたたむか開くと`collapse`を発行します（Element Plusの`Splitter`と同じ）。

## スロット

| 場所                                                                   | 名前                  |
| ---------------------------------------------------------------------- | --------------------- |
| ブロックの上部、ブロックの下部                                         | `#header`、`#footer`  |
| ブロックのテキスト内に置くボタン（アラート、結果表示、ページヘッダー） | `#actions`            |
| 見出しの行の末尾                                                       | `#extra`              |
| フィールド内で値の前と後／行の末尾                                     | `#prefix`、`#suffix`  |
| マークアップを含むタイトルやラベル                                     | `#title`、`#label`    |
| マークアップを含むオーバーレイの内容                                   | `#content`            |
| 空の状態、何にも一致しない状態                                         | `#empty`、`#no-match` |
