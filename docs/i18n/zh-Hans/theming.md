# 主题与密度

组件库有三套主题：`light`、`dark` 和 `hc`（高对比度），以及三种密度：`compact`、`cozy` 和 `comfortable`。两者都不是组件的 prop，而是设置在祖先元素上的属性。组件只读取由此得到的 CSS 变量，并不知道当前是哪套主题。

## 在任何地方切换

```ts
import { useDensity, useTheme } from '@clyso/ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // remembered for the next visit
resetTheme(); // forget the choice and follow the system again
setDensity('compact');
```

`theme` 和 `density` 是只读的。直接给它们赋值会绕过已保存的选择，还会和局部的 provider 冲突，所以请使用对应的 setter。

## 加载时不闪白

主题要等应用启动后才设置，所以当系统是深色、或用户保存的是深色主题时，页面会先短暂显示浅色主题。`themeScript()` 会返回一小段脚本，在应用运行之前就在 `<html>` 上设置好主题和密度，做法与组件库完全一致：读取同一份已保存的选择，没有保存过则跟随系统。把它放在页面 `<head>` 的最前面。使用 Vite 时：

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

请直接从包中引入它，不要复制脚本内容，这样它才能和组件库的存储键及主题保持同步。如果内容安全策略（CSP）禁止内联脚本，需要为它提供哈希值或 nonce。

## 让页面的一部分使用另一套主题

例如浅色页面上的一块深色面板，或者嵌入到别处、无权修改 `<html>` 的小组件：

```vue
<CConfigProvider theme="dark" target="self">
  <Panel />
</CConfigProvider>
```

## 密度会改变什么

`md` 尺寸的控件（按钮、输入框）在 `compact`、`cozy` 和 `comfortable` 下分别高 30、36 和 44 px，内边距、表格行高和文字大小也随之变化。固定尺寸，例如按钮的 `sm`、`lg` 或 `touch`，在任何密度下都不变。

## 给自己的元素写样式

使用与组件相同的 token，你自己的元素就能自动适配每套主题和每种密度：

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

不要写死颜色或尺寸。如果需要的值没有对应的 token，说明设计系统缺了这一项：请反馈出来，而不是硬编码。

最常用的 token：

| 用途 | Token                                                                     |
| ---- | ------------------------------------------------------------------------- |
| 文字 | `--fg-1`（主要）、`--fg-2`（正文）、`--fg-3`（弱化）                      |
| 背景 | `--bg`（页面）、`--card-bg`、`--bg-deep`                                  |
| 线条 | `--border`、`--card-border`、`--line`                                     |
| 状态 | `--success`、`--warning`、`--error`、`--info`，以及各自的 `-ink`、`-tint` |
| 间距 | `--space-1` … `--space-12`（步长 4 px）                                   |
| 密度 | `--d-input-h`、`--d-text-base`、`--d-cell-py`、`--d-cell-px`              |
| 排版 | `--font-sans`、`--font-mono`、`--fs-xs` … `--fs-h1`                       |

完整列表见 `src/tokens/colors_and_type.css`，该文件复制自设计系统。

## 标题字体

标题（`CTitle`、`--font-display`）使用 NeueMachina 字体（PP Neue Machina，出自 Pangram Pangram）。这是一款付费字体：组件库只引用它的名称，不附带字体文件。拥有授权的应用把 woff2 文件放进自己的静态资源，并按组件库要求的名称声明一次：

```css
@font-face {
  font-family: 'NeueMachina';
  font-weight: 400 700;
  font-display: swap;
  src: url('./fonts/NeueMachina.woff2') format('woff2');
}
```

没有这个字体时，标题会使用组件库自带的 Noto Sans。

## 样式表对页面做了哪些设置

`@clyso/ui-kit/styles` 不只包含组件的样式，还包含设计系统的基础样式，作用范围超出了组件本身：

| 设置内容                                                    | 作用于                               |                                                                 |
| ----------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------- |
| 字体、字号、行高、文字颜色和背景                            | `html`、`body`                       | 设计系统的文字和页面样式                                        |
| `box-sizing: border-box`；页面四周没有外边距                | 所有元素；`body`                     | 盒子的尺寸包含内边距和边框；需要 `content-box` 的部分请自行设置 |
| 标题字体、字重和外边距；正文字体和外边距                    | `h1`–`h5`；`p`；`code`、`kbd`、`pre` |                                                                 |
| 链接颜色，无下划线                                          | `a`                                  |                                                                 |
| 使用主题颜色的细滚动条                                      | 所有元素                             | 系统滚动条在 Windows 上宽 17 px                                 |
| 在 `prefers-reduced-motion: reduce` 下，动画和过渡立即完成  | 所有元素，包括应用自己的元素         | 设计系统要求每个产品都这样做                                    |
| 不带前缀的变量：`--primary`、`--bg`、`--fg-1`、`--space-4`… | `:root`                              | 设计系统自己的命名                                              |

应用自己写的、优先级更高的规则会覆盖以上所有设置：例如 `.article a { … }` 会覆盖 `a`。如果某个动画即使在用户要求减少动效时也必须继续播放（比如加载图标的旋转），就像 `CSpinner` 那样，在它自己的 `prefers-reduced-motion` 块中用 `!important` 设置时长。在这条规则下过渡不会运行，因此也不会触发 `transitionend`：应用中等待该事件的代码，在元素的 `transition-duration` 为 `0s` 时也要能继续执行，Vue 的 `<Transition>` 就是这样处理的；`animationend` 则仍会触发。如果应用里有变量与设计系统的变量重名，请给应用的变量换个名字。
