<script setup lang="ts">
  import {
    CButton,
    CCard,
    CSpace,
    CStack,
    CTag,
    CText,
    CTitle,
  } from '../../../src';
</script>

<template>
  <CStack
    class="stack-spread"
    direction="horizontal"
    wrap
    gap="4"
  >
    <CCard class="stack-spread__panel">
      <CStack
        justify="space-between"
        class="stack-spread__column"
      >
        <CStack gap="3">
          <CSpace align="baseline">
            <CTitle :level="4">Replication</CTitle>
            <CTag
              color="success"
              dot
              >In sync</CTag
            >
          </CSpace>
          <CText tone="muted"
            >ceph-prod-fra copies every bucket to ceph-dr-sto. The last change
            arrived 4 s ago.</CText
          >
        </CStack>
        <CSpace>
          <CButton icon="pause">Pause</CButton>
          <CButton
            variant="ghost"
            icon="edit"
            >Edit rules</CButton
          >
        </CSpace>
      </CStack>
    </CCard>

    <CCard class="stack-spread__panel">
      <CStack
        justify="space-between"
        class="stack-spread__column"
      >
        <CStack gap="3">
          <CSpace align="baseline">
            <CTitle :level="4">Lifecycle</CTitle>
            <CTag dot>Idle</CTag>
          </CSpace>
          <CText tone="muted"
            >Moves objects older than 90 days to cold storage.</CText
          >
        </CStack>
        <CSpace>
          <CButton icon="play">Run now</CButton>
          <CButton
            variant="ghost"
            icon="edit"
            >Edit rules</CButton
          >
        </CSpace>
      </CStack>
    </CCard>
  </CStack>
</template>

<style scoped>
  .stack-spread {
    width: 100%;
  }

  /* The panels share the row, each at least this wide. */
  .stack-spread__panel {
    flex: 1 1 240px;
  }

  /* As tall as the panels beside it on a dashboard. */
  .stack-spread__column {
    height: 200px;
  }
</style>
