# 快速上手

`@clyso/ui-kit` 是 CLYSO 设计系统的 Vue 3 组件库。它只有一个 peer 依赖——Vue 3.5.3 及以上版本，底层不依赖任何 UI 框架。

## 安装

```bash
yarn add -E @clyso/ui-kit@alpha
```

组件库还处于 alpha 阶段，请从 `alpha` 标签安装，并锁定确切版本（`-E`；使用 npm 时为 `npm install -E @clyso/ui-kit@alpha`）。不锁定的话，下一个 alpha 版本会被自动装上，而它可能会重命名某个 prop。

## 配置

在应用入口处导入一次样式表。其中包含正文字体（标题字体由应用自己提供，见[主题与密度](theming.md#标题字体)）、三套主题的调色板、密度刻度以及组件级 token。

```ts
// main.ts
import { createApp } from 'vue';
import '@clyso/ui-kit/styles.css';
import App from './App.vue';

createApp(App).mount('#app');
```

用 `CConfigProvider` 包裹整个应用。它会在 `<html>` 上设置 `data-theme` 和 `data-density`，所有组件都靠这两个属性获取主题，包括模态框、tooltip 这类渲染在组件树之外的组件。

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

不传任何 prop 时，它会恢复访问者上次保存的选择；没有保存过则跟随系统：系统开启了增强对比度时用 `hc`，开启了深色模式时用 `dark`，否则用 `light`。

## 使用组件

每个组件都是具名导出。每个文件只导入自己用到的组件：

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

用于跳转的按钮可以传 `to`（使用 vue-router 的 `RouterLink`，因此需要先安装路由）或 `href`。

## 模板类型检查

使用 `vue-tsc` 时，在应用的 `tsconfig.app.json` 中开启 `strictTemplates`。这样拼错的 prop（把 `wrap` 写成 `nowrap`）会直接报错，而不会变成一个毫无作用、也不报任何提示的属性。

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

组件也接受其所渲染元素的原生属性和事件监听器，例如 `id`、`aria-label`、`CInput` 上的 `autocomplete`，以及 `@focus`。`COMPONENTS.md` 中每个组件的章节都写明了是哪个元素。`dataAttributes` 让 `data-*` 属性通过检查，组件库的组件和普通元素都适用。

## 服务端渲染

组件库支持服务端渲染（Nuxt、Vite SSR）。每个组件都会导入自己的 CSS，而 Node 无法加载 CSS，所以服务端构建需要把组件库一起打包，不能交给 Node 直接加载，这和 Vuetify 的做法一样：

```ts
// vite.config.ts
export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
```

只有浏览器才能做的事会等到页面加载后再做：例如终端组件在挂载之后才加载 xterm 及其样式表。

## 去哪里查

- **演练场**（在本仓库中运行 `yarn dev`）展示每个组件的所有状态，每个示例都附有代码。主题和密度可以在它的顶栏切换。
- **`COMPONENTS.md`** 列出了每个组件的 prop、事件和插槽，以及所有图标名称；`docs/components/` 中是同样的内容，每个组件一个文件。两者都由源码生成，因此不会过时。让编辑器里的 AI 助手读取 `llms.txt`：其中有使用规则和组件列表，助手只需打开它要用到的那些组件的文件。
- **其他指南**：[应用框架](app-shell.md)（每个控制台的整体框架）、[构建页面](pages.md)（列表页、详情页、表单页和仪表盘页的写法）、[主题与密度](theming.md)以及[图标](icons.md)。

## 同一页面上的两个 Vue 应用

id 由 Vue 的 `useId()` 生成，而它的计数器是每个应用各自独立的。同一页面上挂载的两个应用会生成相同的 id，`<label for>` 就可能指向错误的输入框。如果页面上挂载了不止一个应用（例如把一个小组件嵌入别人的页面），请为每个应用设置不同的前缀：

```ts
app.config.idPrefix = 'chorus';
```
