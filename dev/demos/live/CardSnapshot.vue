<script setup lang="ts">
  import {
    CCard,
    CCodeBlock,
    CDescriptionItem,
    CDescriptionList,
    CTag,
    CTime,
  } from '../../../src';
</script>

<template>
  <CCard
    class="card-snapshot"
    title="frankfurt · ceph-prod-07"
    meta="v 18.2.4 · 36 OSD · 5 MON"
  >
    <template #extra>
      <CTag
        type="success"
        dot
        >Healthy</CTag
      >
    </template>

    <CDescriptionList
      :column="2"
      size="sm"
    >
      <CDescriptionItem label="Capacity">54 % · ↑ 0.4% / wk</CDescriptionItem>
      <CDescriptionItem label="PGs active">4,096 · 0 degraded</CDescriptionItem>
      <CDescriptionItem label="OSDs up">36 / 36</CDescriptionItem>
      <CDescriptionItem label="Throughput">2.1k ops/s · 24 ms</CDescriptionItem>
    </CDescriptionList>

    <template #footer>
      <div class="card-snapshot__foot">
        <CCodeBlock
          code="chorusctl cluster status frankfurt/ceph-prod-07"
          language="shell"
          plain
        />
        <span class="card-snapshot__when">
          Captured
          <CTime
            value="2026-11-19T09:42:14Z"
            format="utc"
          />
          · scheduled
        </span>
      </div>
    </template>
  </CCard>
</template>

<style scoped>
  .card-snapshot {
    width: 100%;
    max-width: 560px;
  }

  .card-snapshot__foot {
    display: grid;
    gap: var(--space-2);
    width: 100%;
  }

  .card-snapshot__when {
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }
</style>
