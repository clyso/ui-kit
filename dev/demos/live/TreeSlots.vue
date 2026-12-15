<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CTag,
    CTree,
    type Color,
    type Key,
    type TreeNode,
  } from '../../../src';

  // Each bucket keeps its state and totals in `data`, and the slots read them
  // from there.
  interface BucketInfo {
    status: string;
    color: Color;
    objects: string;
  }

  const buckets: TreeNode[] = [
    {
      key: 'photos-frankfurt',
      label: 'photos-frankfurt',
      data: {
        status: 'Replicating',
        color: 'info',
        objects: '1.2 M obj',
      } satisfies BucketInfo,
      children: [
        {
          key: 'photos-frankfurt/2026/',
          label: '2026/',
          suffix: '847 GiB',
          children: [
            {
              key: 'photos-frankfurt/2026/wedding-berg.tar',
              label: 'wedding-berg.tar',
              suffix: '388 GiB',
            },
          ],
        },
        {
          key: 'photos-frankfurt/thumbs/',
          label: 'thumbs/',
          suffix: '128 GiB',
          children: [
            {
              key: 'photos-frankfurt/thumbs/manifest.csv',
              label: 'manifest.csv',
              suffix: '12 MiB',
            },
          ],
        },
      ],
    },
    {
      key: 'backups-stockholm',
      label: 'backups-stockholm',
      data: {
        status: 'Healthy',
        color: 'success',
        objects: '412 K obj',
      } satisfies BucketInfo,
      children: [
        {
          key: 'backups-stockholm/postgres/',
          label: 'postgres/',
          suffix: '310 GiB',
          children: [
            {
              key: 'backups-stockholm/postgres/2026-11-13.dump',
              label: '2026-11-13.dump',
              suffix: '42 GiB',
            },
          ],
        },
      ],
    },
    {
      key: 'logs-oslo',
      label: 'logs-oslo',
      data: {
        status: 'Quota 95%',
        color: 'warning',
        objects: '8.4 M obj',
      } satisfies BucketInfo,
      children: [
        {
          key: 'logs-oslo/rgw/',
          label: 'rgw/',
          suffix: '1.6 TiB',
          children: [
            {
              key: 'logs-oslo/rgw/ops-2026-11-24.log',
              label: 'ops-2026-11-24.log',
              suffix: '2 GiB',
            },
          ],
        },
        {
          key: 'logs-oslo/osd/',
          label: 'osd/',
          suffix: '310 GiB',
          children: [
            {
              key: 'logs-oslo/osd/osd.7.log',
              label: 'osd.7.log',
              suffix: '840 MiB',
            },
          ],
        },
      ],
    },
  ];

  // The buckets start open, and their prefixes start closed.
  const expanded = ref<Key[]>(buckets.map((bucket) => bucket.key));

  const info = (node: TreeNode) => node.data as BucketInfo | undefined;
</script>

<template>
  <div class="tree-slots">
    <CTree
      v-model:expanded-keys="expanded"
      aria-label="Buckets"
      :data="buckets"
    >
      <template #label="{ node }">
        <span class="tree-slots__label">
          <span class="tree-slots__name">{{ node.label }}</span>
          <CTag
            v-if="info(node)"
            class="tree-slots__tag"
            :color="info(node)?.color"
            dot
            >{{ info(node)?.status }}</CTag
          >
        </span>
      </template>
      <template #suffix="{ node }">
        <template v-if="info(node)">
          {{ info(node)?.objects }}
        </template>
        <template v-else>{{ node.suffix }}</template>
      </template>
    </CTree>
  </div>
</template>

<style scoped>
  .tree-slots {
    width: 480px;
    max-width: 100%;
  }

  /* A narrow tree cuts the name, down to its first letters, never the status. */
  .tree-slots__label {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    min-width: 0;
  }

  .tree-slots__name {
    min-width: 3em;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tree-slots__tag {
    flex: none;
  }
</style>
