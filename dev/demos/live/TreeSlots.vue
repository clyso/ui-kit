<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CTag,
    CTree,
    type StatusType,
    type TreeKey,
    type TreeNode,
  } from '../../../src';

  // A bucket's state and totals, kept in `data` and read by the slots.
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
          meta: '847 GiB',
          children: [
            {
              key: 'photos-frankfurt/2026/wedding-berg.tar',
              label: 'wedding-berg.tar',
              meta: '388 GiB',
            },
          ],
        },
        {
          key: 'photos-frankfurt/thumbs/',
          label: 'thumbs/',
          meta: '128 GiB',
          children: [
            {
              key: 'photos-frankfurt/thumbs/manifest.csv',
              label: 'manifest.csv',
              meta: '12 MiB',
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
          meta: '310 GiB',
          children: [
            {
              key: 'backups-stockholm/postgres/2026-11-13.dump',
              label: '2026-11-13.dump',
              meta: '42 GiB',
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
          meta: '1.6 TiB',
          children: [
            {
              key: 'logs-oslo/rgw/ops-2026-11-24.log',
              label: 'ops-2026-11-24.log',
              meta: '2 GiB',
            },
          ],
        },
        {
          key: 'logs-oslo/osd/',
          label: 'osd/',
          meta: '310 GiB',
          children: [
            {
              key: 'logs-oslo/osd/osd.7.log',
              label: 'osd.7.log',
              meta: '840 MiB',
            },
          ],
        },
      ],
    },
  ];

  // The buckets open, their prefixes shut.
  const expanded = ref<TreeKey[]>(buckets.map((bucket) => bucket.key));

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
      <template #meta="{ node }">
        <template v-if="info(node)">
          {{ info(node)?.objects }}
        </template>
        <template v-else>{{ node.meta }}</template>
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
