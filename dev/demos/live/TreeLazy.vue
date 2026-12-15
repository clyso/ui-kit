<script setup lang="ts">
  import { ref } from 'vue';
  import { CText, CTree, type TreeNode } from '../../../src';

  // Prefixes are listed only when a folder opens, the way an S3 listing
  // works. The first time a folder opens, it waits for the "server". The
  // "quarantine/" folder fails on the first try.
  const buckets: TreeNode[] = [
    { key: 'media-frankfurt', label: 'media-frankfurt', isLeaf: false },
    { key: 'logs-stockholm', label: 'logs-stockholm', isLeaf: false },
  ];

  const failed = new Set<string>();
  const message = ref('');

  function list(node: TreeNode): Promise<TreeNode[]> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // A bucket's prefixes start at its root, for example
        // "media-frankfurt/2026/".
        const key = String(node.key).endsWith('/')
          ? String(node.key)
          : `${node.key}/`;

        if (key.endsWith('quarantine/') && !failed.has(key)) {
          failed.add(key);
          message.value = `Could not list ${key}. Open it again to retry.`;
          reject(new Error('timeout'));

          return;
        }

        message.value = '';

        if (key.endsWith('2026/')) {
          resolve([
            {
              key: `${key}report-q3.pdf`,
              label: 'report-q3.pdf',
              suffix: '2 MiB',
            },
            { key: `${key}empty/`, label: 'empty/', children: [] },
          ]);

          return;
        }

        resolve([
          { key: `${key}2026/`, label: '2026/', isLeaf: false },
          { key: `${key}quarantine/`, label: 'quarantine/', isLeaf: false },
          { key: `${key}README.md`, label: 'README.md', suffix: '4 KiB' },
        ]);
      }, 700);
    });
  }
</script>

<template>
  <div class="tree-lazy">
    <CTree
      aria-label="Buckets"
      :data="buckets"
      :on-load="list"
    />
    <CText
      class="tree-lazy__note"
      tag="p"
      tone="muted"
      role="status"
    >
      {{ message }}
    </CText>
  </div>
</template>

<style scoped>
  .tree-lazy {
    width: 420px;
    max-width: 100%;
  }

  .tree-lazy .tree-lazy__note {
    min-height: 1.5em;
    margin-top: var(--space-2);
  }
</style>
