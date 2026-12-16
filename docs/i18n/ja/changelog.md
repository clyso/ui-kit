# 変更履歴

## 2.0.0-alpha.2

`2026-12-16`

### 破壊的変更

- `CHART_LABELS`、`changesInEnglish`、`foldInEnglish`、`shortcutsInEnglish`を削除しました。代わりに`en`と`extendLocale`を使ってください。

### 新機能

- 10言語に対応しました（`CConfigProvider`の`locale`、`setLocale`、`extendLocale`、`useLocale`、`plural`）。
- `CLanguagePicker`を追加しました。
- `CPlayer`を追加しました。
- `CDashboard`を追加しました。
- `CSplitter`と`CSplitterPanel`を追加しました。
- `CStack`と`CSpace`を追加しました。
- `CCodeEditor`を追加しました。
- `CCoverPage`と`CSignInPage`を追加しました。
- `building`、`globe`、`grip-vertical`、`panel-left-open`、`panel-left-close`、`rewind`、`fast-forward`アイコンを追加しました。
- `CCodeBlock`、`CCodeEditor`、`CDiffView`が33言語のシンタックスハイライトに対応しました（`CODE_LANGUAGES`）。
- `CDataTable`に`virtualScroll`、`rowContextMenu`、`v-model:column-widths`を追加しました。
- `CTree`と`CTreeSelect`に`virtualScroll`を追加しました。
- `CTreeSelect`に`checkStrictly`を追加しました。
- `CSelect`に`virtualScroll`、`remote`、`search`イベントを追加しました。
- `CSelect`と`CDropdown`に`#icon`スロットを追加しました。
- `CDropdown`の`placement`に`top-start`と`top-end`を追加しました。
- `CColumnPicker`に`draggable`と`size`を追加しました。
- `CSidebar`に`collapsedWidth`、`collapsible`、`hotkey`、`v-model:expanded-keys`を追加しました。
- `CSlider`に`showTooltip`、`formatTooltip`、トークン`--slider-thumb-scale`と`--slider-hover-band`を追加しました。
- `CLineChart`に`timestamps`、`fill`、`v-model:zoom`、`group`を追加し、最大5つの系列に対応しました。
- `CBarChart`に`series`を追加しました。
- グラフが`--chart-palette-1`～`5`のトークンを使うようになりました。
- `CTabs`に`activationMode`を追加しました。
- `configureToasts`に`placement`を追加しました。`useToast`と`useDialog`がアプリのコンテキストを受け取るようになりました。
- `CAlert`に`banner`を追加しました。
- `CLoading`に`fullscreen`と`#indicator`スロットを追加しました。
- `CProgress`に`steps`を追加しました。
- `CGreetingBanner`に`animated`を追加しました。
- `CLedger`に`loading`、`CCollapseTransition`に`disabled`、`CStatCard`に`locale`を追加しました。
- `CButton`の`soft`と`ghost`で、`info`、`success`、`warning`を使えるようになりました。
- プロパティの型が、それぞれの要素のネイティブ属性を受け付けるようになりました（`strictTemplates`向け）。
- スタイルシートがすべての要素に `box-sizing: border-box` を設定し、`body` の余白をなくします。

### 修正

- `CInput`と`CTextarea`で、IMEの変換中の入力が失われないようになりました。
- `CDateTimePicker`が、幅768px未満でスマートフォン用のパネルを開くようになりました。
- `range`が変わったときに、`CSlider`の値が追従するようになりました。
- 保存中に`CForm`がフォーカスを失わないようになりました。
- `CModal`、`CDrawer`、`CCommandPalette`、`CDialog`、`CShortcutOverlay`が、サーバーでも開いた状態で描画され、閉じるとフォーカスを元に戻し、`KeepAlive`の中でも閉じるようになりました。また、`id`、`class`、`style`、`data-*`、`aria-*`をダイアログに渡すようになりました。
- `options`が変わっても、`CSelect`が選択済みの値のラベルを保つようになりました。
- 最初のナビゲーションに失敗した後も、`CSidebar`が現在のページを強調表示するようになりました。
- 強制カラーモードで、`CResult`がアクティブな行を表示するようになりました。
- `CGreetingBanner`のタイトルが、デフォルトで`h1`になりました。
- `CTooltip`のテキストが変わると、トリガーの位置に追従するようになりました。
- `CCard` は、内容のない説明の下にも下の余白を保つようになりました。
- `CFooter` の `centered` は、広い画面でリンクと詳細をそれぞれ1行に保ちます。
- `CInput`、`CTextarea`、`CSelect`、`CTreeSelect`、`CTagInput` は、ブラウザーが自動入力しても自身の色を保ちます。
- `CHeader` の末尾にあるテキスト付きゴーストボタンは、アイコンのみのボタンと同じ左右の余白になります。
- アイコンもテキストもない`CButton`が、`label`をテキストとして表示するようになりました。
- `dns`アイコンがDNSを表す絵柄になりました。

## 2.0.0-alpha.1

`2026-12-02`

- v2の最初のリリースです。Vue 3.5で動く91のコンポーネント、3つのテーマ、3つの表示密度、サーバーサイドレンダリングに対応しています。
