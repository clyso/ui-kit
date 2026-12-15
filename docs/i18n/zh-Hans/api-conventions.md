# API 约定

同一个概念在所有组件中都使用同一个名称。基于组件库编写自己的组件时，也请沿用这些名称。

## Props

| 概念                                                                                 | 名称                                                                |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| 打开或关闭                                                                           | `show`、`v-model:show`                                              |
| 显示前、隐藏前的延迟                                                                 | `showDelay`、`hideDelay`                                            |
| 进度，0 到 100                                                                       | `percentage`                                                        |
| 表示含义的颜色：`neutral`、`primary`、`info`、`success`、`warning`、`error`          | `color`                                                             |
| 按钮的外观：`solid`、`outline`、`soft`、`ghost`、`link`                              | `variant`                                                           |
| 某个过程的状态：如一个步骤、一个文件                                                 | `status`                                                            |
| 属于哪一种，包括按钮或输入框的 HTML 类型                                             | `type`                                                              |
| 文字的强调程度：`default`、`strong`、`muted`（`CText`）                              | `tone`                                                              |
| 显示在界面上的文字                                                                   | `label`                                                             |
| 只给屏幕阅读器读的名称                                                               | `aria-label`                                                        |
| 显示在界面上的内置文字                                                               | `…Text`：`emptyText`、`confirmText`                                 |
| 只给屏幕阅读器读的内置名称                                                           | `…Label`：`closeLabel`、`clearLabel`                                |
| 列表要显示的内容：页面、标签页、步骤、链接                                           | `items`                                                             |
| 选择器提供的选项                                                                     | `options`                                                           |
| 记录：行、节点、读数                                                                 | `data`                                                              |
| 图表的系列：折线图的各条折线；分组条形图中各个值的名称                               | `series`                                                            |
| 时间轴上每个读数的时间，单位为毫秒                                                   | `timestamps`                                                        |
| 时间轴放大显示的时间段，`[from, to]`                                                 | `v-model:zoom`                                                      |
| 共用同一个光标的多个图表：每个图表设置相同的名称                                     | `group`                                                             |
| 当前值                                                                               | `v-model`                                                           |
| 列表中选中的项                                                                       | `v-model:selectedKey`                                               |
| 用复选框勾选的行                                                                     | `checkable`、`v-model:checkedKeys`；表格用 `v-model:checkedRowKeys` |
| 复选框只代表本行：单独勾选一个文件夹，其中的内容保持原样                             | `checkStrictly`                                                     |
| 展开的行                                                                             | `v-model:expandedKeys`；表格用 `v-model:expandedRowKeys`            |
| 通过拖动调整项的顺序（同 Element、Naive、Ant 的 `draggable`）                        | `draggable`                                                         |
| 只渲染可见范围内的行，适用于成千上万行                                               | `virtualScroll`                                                     |
| 输入时隐藏不匹配的内容                                                               | `filterable`                                                        |
| 输入时查找，但不隐藏内容（如终端的输出）                                             | `searchable`                                                        |
| 输入的文字                                                                           | `v-model:search`                                                    |
| 自定义匹配逻辑                                                                       | `filterMethod`                                                      |
| 显示筛选控件；选中的类别                                                             | `showFilter`；`v-model:filter`                                      |
| 空状态的文字；筛选无结果时的文字                                                     | `emptyText`；`noMatchText`、`noMatchDescription`                    |
| 标题下方的一行说明                                                                   | `description`                                                       |
| 底部的一行小字                                                                       | `note`                                                              |
| 各项的排列方向：`horizontal`、`vertical`（如 `CStack` 中的项、`CSplitter` 中的面板） | `direction`                                                         |
| 面板的尺寸，以像素或百分比表示；尺寸的上下限                                         | `v-model:size`；`min`、`max`                                        |
| 可以折叠到完全隐藏、再重新展开的面板                                                 | `collapsible`                                                       |
| 渲染的元素                                                                           | `tag`                                                               |
| 文字截断前最多显示的行数                                                             | `lineClamp`                                                         |
| 项的键                                                                               | `Key`：字符串或数字                                                 |

有五个名称各自只有一种含义，但和它们在别处的常见含义不同：

- `size` 是组件在尺寸刻度上的大小（`sm`、`md`、`lg`）。唯一的例外是 `CUploadItem` 中文件的 `size`，它表示字节数，与 `File.size` 相同。
- `CModal`、`CDialog` 和 `CPopconfirm` 上的 `danger` 表示一种行为（警示对话框，焦点默认落在“取消”上），而不是颜色；破坏性操作的按钮是带 `color="error"` 的 `solid` 或 `outline` 按钮（在 `soft` 和 `ghost` 上，`error` 表示失败的颜色，例如错误提示中的“重试”按钮）。
- `title` 是标题的文字，例如步骤、锚点、卡片或对话框的标题。列表项的文字则是 `label`。
- `CProgress` 上的 `steps` 是一个数字，表示进度条被分成几段（同 Ant 的 `Progress`）；步骤列表用 `items`。
- `CLineChart` 上的 `group` 是一个字符串，即共用同一个光标的那组图表的名称；而一组项的结构是 `{ key, label, children }`。

## 项的字段

分组是 `{ key, label, children }`；项有 `key` 和 `label`，步骤和锚点用 `title`。树中某一行末尾的文字用 `suffix`。

## 事件

每个 `v-model` 都有对应的 `update:<model>`；选中某一项时触发 `select`；此外还有 `clear`、`remove`、`confirm` 和 `cancel`；接近列表末尾时触发 `load-more`（日志加载更早的行时触发 `load-older`，新加载的行出现在顶部）。拖动面板之间的分隔条时会依次触发 `resize-start`、`resize` 和 `resize-end`，面板折叠或展开时触发 `collapse`（同 Element Plus 的 `Splitter`）。

## 插槽

| 位置                                       | 名称                  |
| ------------------------------------------ | --------------------- |
| 区块的顶部、区块的底部                     | `#header`、`#footer`  |
| 区块文字部分中的按钮（如提示、结果、页头） | `#actions`            |
| 标题行的末尾                               | `#extra`              |
| 输入框中值的前后；行的末尾                 | `#prefix`、`#suffix`  |
| 需要自定义内容的标题或标签                 | `#title`、`#label`    |
| 浮层中需要自定义的内容                     | `#content`            |
| 空状态、无匹配结果的状态                   | `#empty`、`#no-match` |
