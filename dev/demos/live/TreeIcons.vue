<script setup lang="ts">
  import { ref } from 'vue';
  import { CSwitch, CTree, type TreeNode } from '../../../src';

  const showIcon = ref(true);

  // A bucket, a prefix and each kind of object get an icon of their own.
  const buckets: TreeNode[] = [
    {
      key: 'photos-frankfurt',
      label: 'photos-frankfurt',
      icon: 'buckets',
      suffix: '1.2 M obj',
      children: [
        {
          key: 'photos-frankfurt/2026/',
          label: '2026/',
          icon: 'folder',
          suffix: '847 GiB',
          children: [
            {
              key: 'photos-frankfurt/2026/wedding-berg.tar',
              label: 'wedding-berg.tar',
              icon: 'archive',
              suffix: '388 GiB',
            },
            {
              key: 'photos-frankfurt/2026/index.json',
              label: 'index.json',
              icon: 'file',
              suffix: '24 KiB',
            },
          ],
        },
      ],
    },
    {
      key: 'backups-stockholm',
      label: 'backups-stockholm',
      icon: 'buckets',
      suffix: '412 K obj',
      children: [
        {
          key: 'backups-stockholm/postgres/',
          label: 'postgres/',
          icon: 'folder',
          suffix: '310 GiB',
          children: [
            {
              key: 'backups-stockholm/postgres/2026-11-13.dump',
              label: '2026-11-13.dump',
              icon: 'database',
              suffix: '42 GiB',
            },
          ],
        },
        {
          key: 'backups-stockholm/keys/',
          label: 'keys/',
          icon: 'lock',
          suffix: 'SSE-KMS',
          children: [
            {
              key: 'backups-stockholm/keys/rgw-master.pem',
              label: 'rgw-master.pem',
              icon: 'key',
              suffix: '3 KiB',
            },
          ],
        },
      ],
    },
  ];
</script>

<template>
  <div class="tree-icons">
    <CSwitch v-model="showIcon">Icons</CSwitch>
    <CTree
      aria-label="Buckets"
      :data="buckets"
      :show-icon="showIcon"
      default-expand-all
    />
  </div>
</template>

<style scoped>
  .tree-icons {
    display: grid;
    gap: var(--space-3);
    width: 420px;
    max-width: 100%;
  }
</style>
