# 图标

组件库使用一套线性图标：基于 24 单位网格，描边宽 1.5，端点为圆头，颜色与周围文字一致。这套图标来自设计系统；演练场的 CIcon 页面列出了每个图标及其名称，`COMPONENTS.md` 中也有完整的名称列表。

## 使用图标

```vue
<CIcon name="refresh" />

<CButton icon="refresh">Refresh</CButton>
```

只能使用图标集里有的名称。像 `refesh` 这样的拼写错误会被 TypeScript 发现：编辑器会标红，构建会失败，因此页面上永远不会在该显示图标的地方留下一块空白。

**尺寸。** `sm`（14）用于按钮和紧凑的行；`md`（16，默认值）用于行内；`lg`（20）用于表格行和列表；`xl`（24）用于单独显示的图标；`2xl`、`3xl`、`4xl`（32、40、48）用于卡片、区块或整个页面中结果状态的图标。`inherit` 让图标与所在文字一样大。图标放在按钮里时，尺寸由按钮决定。

**颜色。** 图标本身没有颜色；要改颜色，就在它周围的文字上设置 `color`。

**含义。** 如果旁边已有表达同样意思的文字，图标只起装饰作用，会对屏幕阅读器隐藏。单独使用时，请给它加上 `aria-label`：

```vue
<CIcon name="warning" aria-label="Warning" />
```

在按钮或菜单行中，图标总是位于文字之前：`icon` prop 会把它放在那里，没有哪个 prop 能把它放到文字后面。

## 图标集里没有需要的图标时

不必等任何人。把图标加到你的应用里，用上它，然后继续开发。

**1. 自己画，或者从 [Lucide](https://lucide.dev) 拿。** Lucide 的图标基于相同的网格、同样是圆头端点，和我们的图标放在一起很协调。它的许可证（ISC）只要求保留版权声明，所以请留一条注释注明来源。

图标要与这套图标集风格一致，需要做到：

- 使用 24 × 24 网格；
- 用线条而不是填充；小块的实心部分用 `fill="currentColor"` 绘制；
- 不带 `stroke`、`stroke-width` 或颜色属性：这些由 `CIcon` 设置；
- 只使用 `<path>`、`<circle>`、`<rect>`、`<ellipse>`、`<line>`、`<polyline>`。

**2. 在应用启动时注册一次。** 把应用自己的图标都放在同一个文件里：

```ts
// src/icons.ts
import { registerIcons } from '@clyso/ui-kit';

declare module '@clyso/ui-kit' {
  interface IconRegistry {
    'crush-osd': true;
    gauge: true;
  }
}

registerIcons({
  'crush-osd': '<path d="M6 3h12v18H6z" /><path d="M9 17h6" />',
  // Lucide `gauge` (ISC)
  gauge: '<path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" />',
});
```

```ts
// main.ts
import './icons';
```

此后 `<CIcon name="gauge">` 和 `<CButton icon="gauge">` 都能正常使用，并且和图标集中的图标一样有类型检查。

**3. 当第二个应用也需要同一个图标时**，它就应该进入设计系统了。请设计师把它加到图标集中；等它进入组件库后，再从各个应用中删掉。只要名称不变，其他地方都不用改。

只在某个产品里才有意义的图标，例如 CRUSH 树的 `crush-osd` 或 `crush-rack`，会一直留在那个产品中。

## 替换图标集中的图标

`registerIcons` 也能在你的应用中替换图标集里的图标。它适合在设计系统更新之前临时修复，而不是用来改变整套图标的风格。

## 维护者须知：更新图标集

图标集位于 `src/icons/icons.svg`，复制自设计系统的 `assets/icons.svg`。引入新图标的步骤：

1. 用设计系统的 `<symbol>` 元素替换现有的元素。
2. 运行 `yarn icons:generate`。它会重新生成 `CIcon` 读取的 `src/icons/icons.ts`；在你运行之前，`yarn lint` 会一直失败。
3. 运行 `yarn docs:components`，让 `COMPONENTS.md` 列出新的名称。

图标画错了，要在设计系统中修复，而不是在这里改。
