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

## What each part is for

- **`CConfigProvider`** — one, around everything. It puts `data-theme` and
  `data-density` on `<html>`, so modals, drawers, tooltips and toasts, which
  render outside your tree, get the theme too. Without props it follows the
  visitor's stored choice or the system. Details: [Themes and density](theming.md).
- **`CLayout`** — the frame. On a wide screen: the header across the top, the
  menu at the left, the page beside it, the footer at the bottom of the page.
  Under 768 px it switches to the phone layout on its own: the header sticks,
  the menu becomes a drawer opened from the header's ☰ button, and the
  `#bottombar` floats over the bottom. Pages never handle this themselves,
  but for a bar of their own stuck to the bottom of the screen: see
  [A sticky bar at the foot of a page](#a-sticky-bar-at-the-foot-of-a-page).
- **`CHeader`** — `#brand` (a `CLogo`), `#start` after it (a scope or cluster
  switch), `#end` pushed right (actions, account, `CThemePicker`,
  `CDensityPicker`). On a phone, what does not fit goes in `#sheet`, opened by
  a ⋮ button; `#end` gets `mobile` to decide what stays.
- **`CSidebar`** — the menu as data (`groups`), never as markup. A row with
  `to` is a link and is marked current by the route on its own; `count` shows
  how many items a page holds; `pinned` groups sit at the foot. A group with
  `collapsible` folds under its heading (`v-model:expandedKeys`, every group
  open until the reader closes one), and opens itself when one of its rows
  becomes the current page. It folds to a rail of icons
  (`v-model:collapsed`): every row needs an `icon`. With
  `:collapsed-width="0"` it never takes the page's room: the page has the
  full width, and the menu slides in over it from a tab at its edge, closing
  again on a pick, a click outside or Esc.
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

  A toast's `description` render function, and a `useDialog()` dialog's,
  has the app's router, global components, plugins and `app.provide`:
  called in a component, `useToast()` and `useDialog()` take its app. A
  store that may show the first toast passes the app's context,
  `useToast(app._context)`.

  To put the stack elsewhere, set it once in `main.ts`:
  `configureToasts({ placement: 'bottom-right' })`. It takes another
  corner or the middle of the top or bottom edge (`top`, `bottom`); at the
  bottom the stack stands above the phone's `CBottomBar`.

- **Modals and drawers** render where they are written (`CModal`, `CDrawer`
  with `v-model:show`); they lift themselves above the page.
- **Phone or not**: `useLayout()` inside the layout gives `isMobile` and the
  menu's `openSidebar` / `closeSidebar`; `useViewport()` gives `isMobile`
  anywhere.

## A message about the whole system

Maintenance tonight, an outage, a licence about to end: news that concerns
every page is a `CAlert` with `banner`, a square strip across the whole
window. It goes in the `#header` slot, before the `CHeader`: the layout
measures it with the header, so the menu below keeps its place and the
toasts stand under both, and it leaves with the header as the page
scrolls. On a phone the header slot
sticks, the banner with it: make it `closable`.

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

## Pages without the menu

A page of its own, with no menu (a product's start page, a first-run
welcome), is a `CCoverPage`, rendered in place of the app's `CLayout` on its
route: the minimal header, the page's content in its default slot, the
footer, over moving waves that catch a light following the pointer. The
sign-in page is `CSignInPage`, a cover page with a card holding the form in
its middle. Switch on the route, not on two separate apps.

## A sticky bar at the foot of a page

On a phone the `CBottomBar` floats over the bottom of the screen, and
`CLayout` keeps `--layout-bottombar-room` free under the page (plus the
phone's safe area), so the page's end is not hidden behind it. A bar the
page sticks to the bottom itself, Save and Discard under a long form, would
sit behind the bottom bar: on a phone, lift it by the same room.
`useViewport().isMobile` says when; an app with no `#bottombar` keeps
`bottom: 0`.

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
