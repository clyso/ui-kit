# 排版

应用中的所有标题和文字都使用组件库的字号刻度，并通过两个组件来实现：标题用 `CTitle`，文字用 `CText`。不要手动设置字号、字体或文字颜色，而是选用刻度中最接近的一级，这样整个应用看起来才是统一的。

## 标题

`CTitle` 有六个级别。`level` 决定字号，同时也决定渲染的标签，因此页面的大纲层级会与之一致。

| 级别 | 字号  | 标签 | 用途                         |
| ---- | ----- | ---- | ---------------------------- |
| `1`  | 26 px | `h1` | 页面唯一的标题               |
| `2`  | 22 px | `h2` | 页面中的一个分区             |
| `3`  | 20 px | `h3` | 分区中的一个区块、大尺寸结果 |
| `4`  | 18 px | `h4` | 抽屉、小尺寸结果             |
| `5`  | 16 px | `h5` | 模态框、通知                 |
| `6`  | 14 px | `h6` | 卡片                         |

<!-- live: type-titles -->

```vue
<CTitle :level="2">Replication policies</CTitle>

<!-- The text font, for a heading that should not stand out -->
<CTitle :level="4" font="sans">Cluster health</CTitle>

<!-- A modal's title: looks like level 5, is an h2 -->
<CTitle :level="5" tag="h2">Pause replication?</CTitle>

<!-- A hero title: the display size, the tag still from the level -->
<CTitle :level="1" size="display">Good morning</CTitle>
```

如果页面的大纲层级需要，可以用 `tag` 指定与级别不同的标签（`h1`–`h6`，或者用 `span` 渲染不作为标题元素的标题文字）；字号仍由级别决定。

`font` 可以是 `accent`（标题字体，默认值）或 `sans`（正文字体）。`size` 接受任意像素值，覆盖级别对应的字号；只在大号的首屏标题上使用，例如问候横幅的 32 px 和 36 px。

## 文字

`CText` 是按组件库字号刻度显示的文字。界面文字是 13 px，页面正文也是：组件库把 `body` 和 `p` 都设成了这个字号。下表中的字号是 cozy 密度下的值；compact 下每级小 1 px，comfortable 下大 1 px，但任何字号都不会小于 10 px。

| Prop         | 字号  | 用途                                     |
| ------------ | ----- | ---------------------------------------- |
| `size="lg"`  | 15 px | 供阅读的段落：帮助说明、页面标题下的描述 |
| `size="md"`  | 13 px | 界面文字：默认值，无需设置               |
| `size="sm"`  | 12 px | 放在其他内容旁的次要文字：第二行、图注   |
| `size="xs"`  | 11 px | 元信息，而不是句子：时间、数量、提示     |
| `size="2xs"` | 10 px | 标签或徽标内部、图表坐标轴上             |
| `eyebrow`    | 10 px | 区块上方的大写小标题                     |
| `mono`       | —     | id、版本号、表格列中的数字               |

规则是：没有特别理由就用 `md`；小一级用于次要内容，小两级用于元信息；`2xs` 只用在小尺寸元素内或图表上；`lg` 只用于段落。

相近的字号不靠那一两个像素来区分，而是靠颜色。`tone="muted"` 把次要内容显示为灰色，`tone="strong"` 让需要突出的内容更醒目，`strong` 则把文字加粗。较小的文字通常搭配 `muted`。

| Prop            | 颜色       | 用途                             |
| --------------- | ---------- | -------------------------------- |
| `tone="strong"` | 最醒目     | 必须让人看到的名称或数字         |
| （默认）        | 随所在位置 | 其他所有内容：沿用所在位置的颜色 |
| `tone="muted"`  | 灰色       | 元信息、提示、次要内容           |

<!-- live: type-text -->

```vue
<CText tag="p" size="lg">Object lock keeps every version for 30 days.</CText>
<CText tone="strong">ceph-node-04</CText>
<CText size="xs" tone="muted">Updated 4 min ago</CText>
<CText eyebrow>Capacity by tier</CText>
<CText mono>req-7b4e2f9a-3c1d</CText>
```

`CText` 默认渲染为 `span`；`tag="p"` 渲染为段落，`tag="div"` 渲染为块级元素。供阅读的段落每行保持在 70 个字符左右，宽度由布局来控制。

## 链接

链接就是 `CButton`：

- `variant="link" color="primary"` 是句子中的链接，使用链接颜色。
- `variant="link"` 是放在其他内容旁边、不显眼的灰色操作，例如“显示详情”“查看全部”。

两者都沿用所在文字的字号。

## 代码

行内的 id 或版本号用 `CText mono`，命令或文件内容用 `CCodeBlock`，键盘快捷键用 `CKbd`。
