<script setup lang="ts">
  import { ref } from 'vue';
  import { CCollapseTransition, CIcon, CText } from '../../../src';

  const FINDINGS = [
    {
      key: 'pg-autoscale',
      title: 'PG autoscaler is off on 2 pools',
      detail:
        'Pools rgw.buckets.data and cephfs.data keep a fixed PG count. As they grow, each PG holds more data and recovery slows down.',
    },
    {
      key: 'nearfull',
      title: 'OSD 12 is 86% full',
      detail:
        'Writes to it stop at 95%. Add capacity to its host, or lower its weight so data moves to the emptier OSDs.',
    },
    {
      key: 'clock',
      title: 'Clock skew on mon-b',
      detail:
        'mon-b is 0.3 s ahead of the others. Monitors need their clocks within 0.05 s to keep quorum; check its NTP source.',
    },
  ];

  const open = ref<string | null>(null);

  function toggle(key: string): void {
    open.value = open.value === key ? null : key;
  }
</script>

<template>
  <ul class="rows">
    <li
      v-for="finding in FINDINGS"
      :key="finding.key"
      class="rows__item"
    >
      <button
        type="button"
        class="rows__head"
        :aria-controls="`finding-${finding.key}`"
        :aria-expanded="open === finding.key"
        @click="toggle(finding.key)"
      >
        <CIcon
          class="rows__chevron"
          :class="{ 'rows__chevron--open': open === finding.key }"
          name="chevron-right"
        />
        <CText tone="strong">{{ finding.title }}</CText>
      </button>

      <CCollapseTransition
        :id="`finding-${finding.key}`"
        :show="open === finding.key"
      >
        <CText
          class="rows__detail"
          tag="p"
        >
          {{ finding.detail }}
        </CText>
      </CCollapseTransition>
    </li>
  </ul>
</template>

<style scoped>
  .rows {
    width: min(520px, 100%);
    margin: 0;
    padding: 0;
    list-style: none;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }

  .rows__item + .rows__item {
    border-top: var(--bw-hair) solid var(--border);
  }

  .rows__head {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    width: 100%;
    padding: var(--space-3) var(--space-4);
    font: inherit;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: none;
  }

  .rows__head:hover {
    background: var(--hover-overlay);
  }

  .rows__head:focus-visible {
    outline: none;
    box-shadow: var(--ring-in);
  }

  .rows__chevron {
    --icon-size: 14px;

    color: var(--fg-3);
    transition: transform var(--dur-base) var(--ease-out-soft);
  }

  .rows__chevron--open {
    transform: rotate(90deg);
  }

  .rows__detail {
    padding: 0 var(--space-4) var(--space-3)
      calc(var(--space-4) + 14px + var(--space-2));
    line-height: 1.55;
  }
</style>
