<script setup lang="ts">
  import { CDescriptionItem, CDescriptionList } from '../../../src';
</script>

<template>
  <CDescriptionList
    class="description-top"
    label-placement="top"
    :column="4"
    size="lg"
  >
    <CDescriptionItem label="Release">Reef 18.2.7</CDescriptionItem>
    <CDescriptionItem label="Servers">48</CDescriptionItem>
    <CDescriptionItem label="Managers">3</CDescriptionItem>
    <CDescriptionItem label="Site">Frankfurt 2, rooms A and B</CDescriptionItem>
    <CDescriptionItem label="Raw capacity">1.9 PB</CDescriptionItem>
    <CDescriptionItem label="Used">61%</CDescriptionItem>
    <CDescriptionItem
      label="Cluster ID"
      type="id"
      :span="2"
      >c-7b4e2f9a-0d5e-4b8f-a1c2-33e9</CDescriptionItem
    >
  </CDescriptionList>
</template>

<style scoped>
  .description-top {
    width: 100%;
  }
</style>
