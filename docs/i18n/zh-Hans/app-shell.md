# 应用框架

所有 CLYSO 控制台都按同样的方式搭建：最外层一个 `CConfigProvider`，里面一个 `CLayout`，再用组件库提供的各种栏填充布局的插槽。这部分只需在 `App.vue` 中写一次，页面只负责填充中间的区域。

```
CConfigProvider          theme and density for everything, modals included
└─ CLayout               the frame: header, menu, page, footer, phone bars
   ├─ #header   CHeader      brand · what the app needs · theme and density
   ├─ #sidebar  CSidebar     the menu, as data
   ├─ default   RouterView   the page (see Building a page)
   ├─ #footer   CFooter      links, copyright, build
   └─ #bottombar CBottomBar  phone only: the two to five most used places
```

## 完整的 App.vue

```vue
<script setup lang="ts">
  import {
    CBottomBar,
    CConfigProvider,
    CDensityPicker,
    CFooter,
    CHeader,
    CLayout,
    CLogo,
    CSidebar,
    CThemePicker,
    type BottomBarItem,
    type SidebarGroup,
  } from '@clyso/ui-kit';
  import { ref } from 'vue';

  const menu: SidebarGroup[] = [
    {
      key: 'fleet',
      label: 'Fleet',
      children: [
        {
          key: 'overview',
          label: 'Overview',
          icon: 'home',
          to: '/',
          match: 'exact',
        },
        {
          key: 'clusters',
          label: 'Clusters',
          icon: 'clusters',
          to: '/clusters',
          count: 12,
        },
        { key: 'buckets', label: 'Buckets', icon: 'buckets', to: '/buckets' },
      ],
    },
    {
      key: 'account',
      pinned: true,
      children: [
        {
          key: 'settings',
          label: 'Settings',
          icon: 'settings',
          to: '/settings',
        },
      ],
    },
  ];

  const places: BottomBarItem[] = [
    {
      key: 'overview',
      label: 'Overview',
      icon: 'home',
      to: '/',
      match: 'exact',
    },
    { key: 'clusters', label: 'Clusters', icon: 'clusters', to: '/clusters' },
  ];

  // Stored by the app, so the menu stays folded across visits.
  const folded = ref(localStorage.getItem('menu-folded') === '1');

  function rememberFold(value: boolean): void {
    localStorage.setItem('menu-folded', value ? '1' : '0');
  }
</script>

<template>
  <CConfigProvider>
    <CLayout>
      <template #header>
        <CHeader>
          <template #brand>
            <CLogo
              product="Console"
              to="/"
            />
          </template>
          <template #end>
            <CThemePicker />
            <CDensityPicker />
          </template>
        </CHeader>
      </template>

      <template #sidebar>
        <CSidebar
          v-model:collapsed="folded"
          :groups="menu"
          aria-label="Main menu"
          @update:collapsed="rememberFold"
        />
      </template>

      <RouterView />

      <template #footer>
        <CFooter
          :items="[{ label: 'Imprint', href: 'https://clyso.com/imprint' }]"
        />
      </template>

      <template #bottombar>
        <CBottomBar
          :items="places"
          aria-label="Main places"
        />
      </template>
    </CLayout>
  </CConfigProvider>
</template>
```

## 各部分的作用

- **`CConfigProvider`**：全局只用一个，包裹整个应用。它在 `<html>` 上设置 `data-theme` 和 `data-density`，因此渲染在组件树之外的模态框、抽屉、tooltip 和 toast 也能拿到主题。不传 prop 时，它会沿用访问者已保存的选择，或者跟随系统设置。详见[主题与密度](theming.md)。
- **`CLayout`**：页面的整体框架。宽屏下，顶栏横贯顶部，菜单在左侧，页面在菜单右侧，页脚位于页面底部。宽度小于 768 px 时，它会自动切换为手机布局：顶栏固定在顶部，菜单变成由顶栏 ☰ 按钮打开的抽屉，`#bottombar` 悬浮在屏幕底部。页面完全不用自己处理这些，唯一的例外是页面自己要固定在屏幕底部的栏，见[页面底部的固定栏](#页面底部的固定栏)。
- **`CHeader`**：`#brand` 放品牌标识（一个 `CLogo`），其后的 `#start` 放范围或集群切换，`#end` 靠右放置（操作、账户、`CThemePicker`、`CDensityPicker`）。在手机上，放不下的内容放进 `#sheet`，通过 ⋮ 按钮打开；`#end` 会收到 `mobile`，用来决定哪些内容留在顶栏上。
- **`CSidebar`**：菜单用数据（`groups`）描述，而不是写在模板里。带 `to` 的行是链接，会根据当前路由自动高亮；`count` 显示页面中的条目数；`pinned` 分组固定在底部。带 `collapsible` 的分组可以收进它的标题下（`v-model:expandedKeys`；在用户关闭某个分组之前，所有分组都是展开的），当其中某一行成为当前页面时，分组会自动展开。整个菜单可以收起为一列图标（`v-model:collapsed`），所以每一行都需要 `icon`。设置 `:collapsed-width="0"` 时，菜单从不占用页面的空间：页面始终占满整个宽度，菜单从它边缘的标签处滑出并覆盖在页面之上，选中一行、点击外部或按 Esc 时关闭。
- **`CFooter`**：放链接和元信息行（版权、版本）。没有菜单的页面使用 `centered`。
- **`CBottomBar`**：只在手机上显示，放两到五个最常用的入口，其余入口都在菜单抽屉里。

## 无需配置的功能

- **Toast**：在任何地方（页面、store）调用 `useToast()`，toast 就会堆叠显示在右上角、顶栏下方。不需要挂载任何组件。

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

  toast 的 `description` 渲染函数，以及 `useDialog()` 对话框的渲染函数，都能使用应用的路由、全局组件、插件和 `app.provide`：在组件中调用时，`useToast()` 和 `useDialog()` 会使用该组件所在的应用。如果某个 store 可能弹出第一条 toast，需要传入应用的上下文：`useToast(app._context)`。

  要把 toast 放到别的位置，在 `main.ts` 中设置一次即可：`configureToasts({ placement: 'bottom-right' })`。它也可以放在其他角落，或者顶边、底边的中间（`top`、`bottom`）；放在底部时，toast 会显示在手机的 `CBottomBar` 上方。

- **模态框和抽屉**写在哪里就在哪里渲染（`CModal`、`CDrawer`，配合 `v-model:show`），它们会自动浮在页面上层。
- **判断是否为手机**：在布局内部，`useLayout()` 提供 `isMobile` 以及菜单的 `openSidebar` / `closeSidebar`；`useViewport()` 在任何地方都能提供 `isMobile`。

## 面向整个系统的通知

今晚维护、服务中断、许可证即将到期：这类与所有页面都相关的消息，用带 `banner` 的 `CAlert` 显示，它是一条横跨整个窗口的直角横幅。把它放在 `#header` 插槽中、`CHeader` 之前：布局会把它和顶栏一起计算高度，因此下方菜单的位置不会变，toast 也会显示在两者下方；页面滚动时，它会随顶栏一起滚出视野。在手机上，顶栏插槽固定在顶部，横幅也随之固定，所以请把它设为 `closable`。

```vue
<template #header>
  <CAlert
    v-if="maintenance"
    banner
    color="warning"
    title="Maintenance tonight from 22:00 to 23:00 CET"
    closable
  >
    Writes to Production pause for about 15 minutes.
  </CAlert>
  <CHeader>…</CHeader>
</template>
```

## 不带菜单的页面

不带菜单的独立页面（产品首页、首次使用时的欢迎页）使用 `CCoverPage`，在对应路由上代替应用的 `CLayout` 渲染。它包含精简的顶栏、默认插槽中的页面内容和页脚，背景是流动的波浪，波浪上的光会跟随指针移动。登录页是 `CSignInPage`，即中间放着一张表单卡片的封面页。请按路由切换，而不是拆成两个独立的应用。

## 页面底部的固定栏

在手机上，`CBottomBar` 悬浮在屏幕底部，`CLayout` 会在页面下方预留 `--layout-bottombar-room` 的空间（再加上手机的安全区域），使页面末尾不会被它挡住。如果页面自己把一个栏固定在底部（例如长表单下方的“保存”和“放弃”），它会被底部栏挡住：在手机上，需要把它抬高同样的距离。何时需要抬高，由 `useViewport().isMobile` 判断；没有 `#bottombar` 的应用保持 `bottom: 0` 即可。

```vue
<script setup lang="ts">
  import { CButton, CSpace, useViewport } from '@clyso/ui-kit';

  const { isMobile } = useViewport();
</script>

<template>
  <CSpace
    class="save-bar"
    :class="{ 'save-bar--phone': isMobile }"
    gap="3"
    justify="end"
  >
    <CButton type="reset">Discard</CButton>
    <CButton
      type="submit"
      variant="solid"
      >Save</CButton
    >
  </CSpace>
</template>

<style scoped>
  .save-bar {
    position: sticky;
    bottom: 0;
    padding: var(--space-3) 0;
    background: var(--bg);
    border-top: var(--bw-hair) solid var(--border);
  }

  .save-bar--phone {
    bottom: calc(
      var(--layout-bottombar-room) + env(safe-area-inset-bottom, 0px)
    );
  }
</style>
```

## 规则

- 每个应用只有一个 `CConfigProvider` 和一个 `CLayout`；不要在页面内部再嵌套第二个布局。
- 菜单就是应用的地图：每个顶级页面都对应一行；行名用名词（写“Clusters”，而不是“Manage clusters”），英文采用句首大写（sentence case）。
- 顶栏只放始终有用的内容（范围、账户、主题）。页面自己的操作放在该页面的 `CPageHeader` 中，不要放进顶栏。
- 框架已经提供的东西不要自己再做：不要自建顶栏、侧边菜单、手机端抽屉、toast 容器或主题切换。

下一步：[构建页面](pages.md)。
