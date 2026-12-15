<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CCodeEditor,
    CResult,
    CSplitter,
    CSplitterPanel,
    CText,
    CTree,
    type Key,
    type TreeNode,
  } from '../../../src';

  // What can be put on the plan, by group.
  const RESOURCES: TreeNode[] = [
    {
      key: 'compute',
      label: 'Compute',
      children: [
        { key: 'vm', label: 'Virtual machine', icon: 'vm' },
        { key: 'vm-set', label: 'VM scale set', icon: 'vm-set' },
        { key: 'ssh-key', label: 'SSH key', icon: 'key' },
      ],
    },
    {
      key: 'storage',
      label: 'Storage',
      children: [{ key: 'disk', label: 'Disk', icon: 'disk-hdd' }],
    },
    {
      key: 'network',
      label: 'Network',
      children: [
        { key: 'net', label: 'Network', icon: 'network' },
        { key: 'subnet', label: 'Subnet', icon: 'subnet' },
        { key: 'lb', label: 'Load balancer', icon: 'load-balancer' },
        { key: 'dns', label: 'DNS zone', icon: 'dns' },
      ],
    },
  ];

  // The plan: what is on it, level by level.
  const OUTLINE: TreeNode[] = [
    {
      key: 'level-0',
      label: 'Level 0',
      suffix: '3',
      children: [
        {
          key: 'network1',
          label: 'network1',
          icon: 'network',
          suffix: 'network',
        },
        { key: 'vm1', label: 'vm1', icon: 'vm', suffix: 'vm' },
        { key: 'vm2', label: 'vm2', icon: 'vm', suffix: 'vm' },
      ],
    },
  ];

  const selected = ref<Key | null>('vm1');

  // The plan as JSON, edited in place.
  const code = ref(
    JSON.stringify(
      {
        group: 'blueprints',
        version: 'v1',
        type: 'plan',
        meta: { name: 'web-tier', revision: 3 },
        embeds: [
          { alias: 'network1', type: 'network', spec: { cidr: '10.0.0.0/16' } },
          {
            alias: 'vm1',
            type: 'vm',
            spec: { size: 'm2.large', network: 'network1' },
          },
          {
            alias: 'vm2',
            type: 'vm',
            spec: { size: 'm2.large', network: 'network1' },
          },
        ],
      },
      null,
      2,
    ),
  );
</script>

<template>
  <div class="splitter-editor">
    <CSplitter>
      <CSplitterPanel
        size="22%"
        :min="160"
        max="40%"
        collapsible
      >
        <div class="splitter-editor__pane">
          <CText eyebrow>Resources</CText>
          <CTree
            :data="RESOURCES"
            aria-label="Resources"
            default-expand-all
            :selectable="false"
          />
        </div>
      </CSplitterPanel>

      <CSplitterPanel :min="240">
        <div class="splitter-editor__canvas">
          <CResult
            size="sm"
            icon="grid"
            title="Drag a resource onto the canvas"
          />
        </div>
      </CSplitterPanel>

      <CSplitterPanel
        size="32%"
        :min="220"
        collapsible
      >
        <CSplitter direction="vertical">
          <CSplitterPanel
            size="40%"
            :min="96"
          >
            <div class="splitter-editor__pane">
              <CText eyebrow>Outline</CText>
              <CTree
                v-model:selected-key="selected"
                :data="OUTLINE"
                aria-label="Outline"
                default-expand-all
              />
            </div>
          </CSplitterPanel>
          <CSplitterPanel :min="120">
            <div class="splitter-editor__pane">
              <CText eyebrow>Blueprint JSON</CText>
              <CCodeEditor
                v-model="code"
                language="json"
                :max-rows="200"
                aria-label="Blueprint JSON"
              />
            </div>
          </CSplitterPanel>
        </CSplitter>
      </CSplitterPanel>
    </CSplitter>
  </div>
</template>

<style scoped>
  .splitter-editor {
    width: 100%;
    height: 480px;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .splitter-editor__pane {
    display: grid;
    gap: var(--space-2);
    align-content: start;
    padding: var(--space-3);
  }

  .splitter-editor__canvas {
    display: grid;
    place-items: center;
    height: 100%;
  }
</style>
