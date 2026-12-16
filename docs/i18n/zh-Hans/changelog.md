# 更新日志

## 2.0.0-alpha.2

`unreleased`

### 破坏性变更

- 移除 `CHART_LABELS`、`changesInEnglish`、`foldInEnglish` 和 `shortcutsInEnglish`；请改用 `en` 和 `extendLocale`。

### 新功能

- 新增十种语言：`CConfigProvider` 的 `locale`、`setLocale`、`extendLocale`、`useLocale`、`plural`。
- 新增 `CLanguagePicker`。
- 新增 `CPlayer`。
- 新增 `CDashboard`。
- 新增 `CSplitter` 和 `CSplitterPanel`。
- 新增 `CStack` 和 `CSpace`。
- 新增 `CCodeEditor`。
- 新增 `CCoverPage` 和 `CSignInPage`。
- 新增 `building`、`globe`、`grip-vertical`、`panel-left-open`、`panel-left-close`、`rewind` 和 `fast-forward` 图标。
- `CCodeBlock`、`CCodeEditor` 和 `CDiffView` 支持 33 种语言的语法高亮（`CODE_LANGUAGES`）。
- `CDataTable` 新增 `virtualScroll`、`rowContextMenu` 和 `v-model:column-widths`。
- `CTree` 和 `CTreeSelect` 新增 `virtualScroll`。
- `CTreeSelect` 新增 `checkStrictly`。
- `CSelect` 新增 `virtualScroll`、`remote` 和 `search` 事件。
- `CSelect` 和 `CDropdown` 新增 `#icon` 插槽。
- `CDropdown` 的 `placement` 新增 `top-start` 和 `top-end`。
- `CColumnPicker` 新增 `draggable` 和 `size`。
- `CSidebar` 新增 `collapsedWidth`、`collapsible`、`hotkey` 和 `v-model:expanded-keys`。
- `CSlider` 新增 `showTooltip`、`formatTooltip`，以及 `--slider-thumb-scale` 和 `--slider-hover-band` 令牌。
- `CLineChart` 新增 `timestamps`、`fill`、`v-model:zoom`、`group`，并支持最多五个系列。
- `CBarChart` 新增 `series`。
- 图表使用 `--chart-palette-1`…`5` 令牌。
- `CTabs` 新增 `activationMode`。
- `configureToasts` 新增 `placement`；`useToast` 和 `useDialog` 使用应用的上下文。
- `CAlert` 新增 `banner`。
- `CLoading` 新增 `fullscreen` 和 `#indicator` 插槽。
- `CProgress` 新增 `steps`。
- `CGreetingBanner` 新增 `animated`。
- `CLedger` 新增 `loading`；`CCollapseTransition` 新增 `disabled`；`CStatCard` 新增 `locale`。
- `CButton` 的 `soft` 和 `ghost` 新增 `info`、`success` 和 `warning`。
- Props 类型接受其元素的原生属性，以支持 `strictTemplates`。
- 样式表为所有元素设置 `box-sizing: border-box`，并去掉 `body` 的外边距。

### 修复

- `CInput` 和 `CTextarea` 保留输入法组合输入。
- `CDateTimePicker` 在 768 px 以下打开手机面板。
- `CSlider` 的值随 `range` 的变化而更新。
- `CForm` 在保存时保留焦点。
- `CModal`、`CDrawer`、`CCommandPalette`、`CDialog` 和 `CShortcutOverlay` 在服务端以打开状态渲染，关闭后归还焦点，在 `KeepAlive` 中会关闭，并把 `id`、`class`、`style`、`data-*` 和 `aria-*` 传给对话框。
- `CSelect` 在 `options` 变化后保留已选值的标签。
- 首次导航失败后，`CSidebar` 仍能标记当前页面。
- `CResult` 在强制颜色模式下显示当前行。
- `CGreetingBanner` 的标题默认为 `h1`。
- `CTooltip` 的文字变化时会跟随其触发元素。
- `CCard` 只有描述、没有内容时，也保留底部内边距。
- `CFooter` 的 `centered` 在宽屏上让链接和信息各保持一行。
- `CInput`、`CTextarea`、`CSelect`、`CTreeSelect` 和 `CTagInput` 在浏览器自动填充时保持自身的颜色。
- `CHeader` 末端带文字的幽灵按钮使用纯图标按钮的左右内边距。
- `CButton` 没有图标和文字时，以 `label` 作为文字。
- `dns` 图标读作 DNS。

## 2.0.0-alpha.1

`2026-12-02`

- v2 首个版本：基于 Vue 3.5 的 91 个组件，三种主题、三种密度，支持服务端渲染。
