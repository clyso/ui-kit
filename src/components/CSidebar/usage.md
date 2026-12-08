**Groups that fold.** A group with `collapsible` and a `label` gets a
chevron at the end of its heading; a click, Enter or Space on the heading
folds its rows away and opens them again. `v-model:expandedKeys` holds the
keys of the open groups: left out, every group starts open; store it to keep
the reader's choice across visits. A group with no `collapsible` stays open
whatever the keys say. A group opens itself when one of its rows becomes the
current page: at once on the page's first load, sliding on a later page.
Closed by the reader while that row stays current, it stays closed. On the
rail every row shows, and a heading is a plain title.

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
