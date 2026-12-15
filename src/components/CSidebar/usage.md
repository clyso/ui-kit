**Groups that fold.** Give a group `collapsible` and a `label`, and its
heading gets an arrow at the end. A click on the heading, or Enter or Space
on it, hides the group's rows; doing it again shows them. `v-model:expandedKeys`
holds the keys of the open groups. If you leave it out, every group starts
open. Save it to keep the user's choice for the next visit. A group without
`collapsible` always stays open, whatever the keys say. A group opens by
itself when one of its rows becomes the current page. If the user then closes
it while that row is still the current page, it stays closed. While the menu
is narrowed to icons, every row shows, and a heading is a plain title.

```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import { CSidebar, type Key, type SidebarGroup } from '@clyso/ui-kit';

  const menu: SidebarGroup[] = [
    {
      key: 'fleet',
      label: 'Fleet',
      collapsible: true,
      children: [
        { key: 'clusters', label: 'Clusters', icon: 'fleet', to: '/clusters' },
        { key: 'servers', label: 'Servers', icon: 'server', to: '/servers' },
      ],
    },
  ];

  const stored = localStorage.getItem('menu-open');
  const open = ref<Key[] | undefined>(stored ? JSON.parse(stored) : undefined);

  function rememberOpen(keys: Key[]): void {
    localStorage.setItem('menu-open', JSON.stringify(keys));
  }
</script>

<template>
  <CSidebar
    v-model:expanded-keys="open"
    :groups="menu"
    @update:expanded-keys="rememberOpen"
  />
</template>
```

**A menu that slides over the page.** With `:collapsed-width="0"` the menu
does not narrow to a column of icons and never takes the page's room: the
page has the full width. A narrow tab hangs at the left edge of the page; it
opens the menu over the page and closes it again, and so does ⌘B (Ctrl+B
outside a Mac; `hotkey`), which its tooltip shows. The menu also
closes when the user picks a row, clicks outside it or presses Esc. Such a
menu has no fold button at its bottom. A closed menu cannot be reached with Tab, and screen readers skip
it; if the focus was inside it, the focus moves to the tab. Bind
`v-model:collapsed` and save it to keep the menu open after a reload. On a
phone the menu is a drawer, as always.

```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import { CHeader, CLayout, CLogo, CSidebar } from '@clyso/ui-kit';
  import { menu } from './menu';

  const hidden = ref(localStorage.getItem('menu-hidden') === '1');

  function rememberHidden(value: boolean): void {
    localStorage.setItem('menu-hidden', value ? '1' : '0');
  }
</script>

<template>
  <CLayout>
    <template #header>
      <CHeader>
        <template #brand>
          <CLogo to="/" />
        </template>
      </CHeader>
    </template>

    <template #sidebar>
      <CSidebar
        v-model:collapsed="hidden"
        :groups="menu"
        :collapsed-width="0"
        @update:collapsed="rememberHidden"
      />
    </template>

    <RouterView />
  </CLayout>
</template>
```
