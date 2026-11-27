<script setup lang="ts">
  import { CButton, CText } from '../../../src';
</script>

<template>
  <div class="type-sample">
    <div class="type-sample__row">
      <CText
        mono
        size="sm"
        tone="muted"
        >lg · 15 px</CText
      >
      <CText size="lg">Writes stop at the quota.</CText>
    </div>
    <div class="type-sample__row">
      <CText
        mono
        size="sm"
        tone="muted"
        >md · 13 px</CText
      >
      <CText>Writes stop at the quota.</CText>
    </div>
    <div class="type-sample__row">
      <CText
        mono
        size="sm"
        tone="muted"
        >sm · 12 px</CText
      >
      <CText size="sm">Writes stop at the quota.</CText>
    </div>
    <div class="type-sample__row">
      <CText
        mono
        size="sm"
        tone="muted"
        >xs · 11 px</CText
      >
      <CText size="xs">Writes stop at the quota.</CText>
    </div>
    <div class="type-sample__row">
      <CText
        mono
        size="sm"
        tone="muted"
        >2xs · 10 px</CText
      >
      <CText size="2xs">Writes stop at the quota.</CText>
    </div>
    <div class="type-sample__row">
      <CText
        mono
        size="sm"
        tone="muted"
        >tone</CText
      >
      <div class="type-sample__stack">
        <CText tone="strong">ceph-node-04</CText>
        <CText
          size="xs"
          tone="muted"
          >Updated 4 min ago</CText
        >
      </div>
    </div>
    <div class="type-sample__row">
      <CText
        mono
        size="sm"
        tone="muted"
        >eyebrow · 10 px</CText
      >
      <CText eyebrow>Capacity by tier</CText>
    </div>
    <div class="type-sample__row">
      <CText
        mono
        size="sm"
        tone="muted"
        >mono</CText
      >
      <CText mono>req-7b4e2f9a-3c1d · Ceph 18.2.4</CText>
    </div>
    <div class="type-sample__row">
      <CText
        mono
        size="sm"
        tone="muted"
        >links</CText
      >
      <CText>
        Replication is paused. Read the
        <CButton
          variant="link"
          color="primary"
          href="#"
          >runbook</CButton
        >
        ·
        <CButton variant="link">Show details</CButton>
      </CText>
    </div>
  </div>
</template>

<style scoped>
  .type-sample {
    display: grid;
    gap: var(--space-4);
  }

  .type-sample__row {
    display: grid;
    grid-template-columns: 140px minmax(0, 1fr);
    gap: var(--space-4);
    align-items: baseline;
  }

  .type-sample__stack {
    display: grid;
  }

  @media (max-width: 640px) {
    .type-sample__row {
      grid-template-columns: minmax(0, 1fr);
      gap: var(--space-1);
    }
  }
</style>
