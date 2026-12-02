# The app shell

Every CLYSO console is built the same way: one `CConfigProvider` around the
app, one `CLayout` inside it, and the layout's slots filled with the kit's bars.
Build this once, in `App.vue`; pages only fill the middle.

```
CConfigProvider          theme and density for everything, modals included
└─ CLayout               the frame: header, menu, page, footer, phone bars
   ├─ #header   CHeader      brand · what the app needs · theme and density
   ├─ #sidebar  CSidebar     the menu, as data
   ├─ default   RouterView   the page (see Building a page)
   ├─ #footer   CFooter      links, copyright, build
   └─ #bottombar CBottomBar  phone only: the two to five most used places
```

## The whole of App.vue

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
        { key: 'overview', label: 'Overview', icon: 'home', to: '/' },
        { key: 'clusters', label: 'Clusters', icon: 'clusters', to: '/clusters', count: 12 },
        { key: 'buckets', label: 'Buckets', icon: 'buckets', to: '/buckets' },
      ],
    },
    {
      key: 'account',
      pinned: true,
      children: [{ key: 'settings', label: 'Settings', icon: 'settings', to: '/settings' }],
    },
  ];

  const places: BottomBarItem[] = [
    { key: 'overview', label: 'Overview', icon: 'home', to: '/' },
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
            <CLogo product="Console" to="/" />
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
        <CFooter :items="[{ label: 'Imprint', href: 'https://clyso.com/imprint' }]" />
      </template>

      <template #bottombar>
        <CBottomBar :items="places" aria-label="Main places" />
      </template>
    </CLayout>
  </CConfigProvider>
</template>
```

## What each part is for

- **`CConfigProvider`** — one, around everything. It puts `data-theme` and
  `data-density` on `<html>`, so modals, drawers, tooltips and toasts, which
  render outside your tree, get the theme too. Without props it follows the
  visitor's stored choice or the system. Details: [Themes and density](theming.md).
- **`CLayout`** — the frame. On a wide screen: the header across the top, the
  menu at the left, the page beside it, the footer at the bottom of the page.
  Under 768 px it switches to the phone layout on its own: the header sticks,
  the menu becomes a drawer opened from the header's ☰ button, and the
  `#bottombar` floats over the bottom. Pages never handle this themselves.
- **`CHeader`** — `#brand` (a `CLogo`), `#start` after it (a scope or cluster
  switch), `#end` pushed right (actions, account, `CThemePicker`,
  `CDensityPicker`). On a phone, what does not fit goes in `#sheet`, opened by
  a ⋮ button; `#end` gets `mobile` to decide what stays.
- **`CSidebar`** — the menu as data (`groups`), never as markup. A row with
  `to` is a link and is marked current by the route on its own; `count` shows
  how many items a page holds; `pinned` groups sit at the foot. It folds to a
  rail of icons (`v-model:collapsed`): every row needs an `icon`.
- **`CFooter`** — links and the meta row (copyright, version). `centered` for a
  page with no menu.
- **`CBottomBar`** — phone only, two to five places. Everything else is in the
  menu drawer.

## Things that need no setup

- **Toasts**: call `useToast()` anywhere — a page, a store — and the stack
  appears top right under the header. There is no component to mount.

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

- **Modals and drawers** render where they are written (`CModal`, `CDrawer`
  with `v-model:show`); they lift themselves above the page.
- **Phone or not**: `useLayout()` inside the layout gives `isMobile` and the
  menu's `openSidebar` / `closeSidebar`; `useViewport()` gives `isMobile`
  anywhere.

## Pages without the menu

Sign-in and first-run pages use the same `CLayout` with no `#sidebar`, a
`CHeader minimal` (taller, brand only) and a `CFooter centered`. Switch on the
route, not on two separate apps.

## Rules

- One `CConfigProvider` and one `CLayout` per app; never a second layout inside
  a page.
- The menu is the app's map: every top-level page has a row, rows are nouns
  ("Clusters", not "Manage clusters"), sentence case.
- The header holds what is always relevant (scope, account, theme). A page's
  own actions go in its `CPageHeader`, never in the top bar.
- Don't hand-build what the shell provides: no own top bar, side menu, phone
  drawer, toast container or theme switch.

Next: [Building a page](pages.md).
