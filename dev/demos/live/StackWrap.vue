<script setup lang="ts">
  import { CStack, CStatCard } from '../../../src';
</script>

<template>
  <CStack
    class="stack-wrap"
    direction="horizontal"
    wrap
    gap="4"
  >
    <CStatCard
      class="stack-wrap__card"
      label="Servers"
      :value="48"
      note="6 wait for a cluster"
    />
    <CStatCard
      class="stack-wrap__card"
      label="Raw capacity"
      :value="1.92"
      :precision="1"
      unit="PB"
      delta="4%"
      trend="up"
      note="vs last week"
    />
    <CStatCard
      class="stack-wrap__card"
      label="Replication lag"
      :value="2.4"
      unit="s"
      color="warning"
      delta="0.6 s"
      trend="down"
      sentiment="good"
      note="vs an hour ago"
    />
    <CStatCard
      class="stack-wrap__card"
      label="Objects"
      value="1.2 B"
      note="in 312 buckets"
    />
  </CStack>
</template>

<style scoped>
  /* The width of its column: a wrapping row inside another flex row
     shrinks to its widest card otherwise. */
  .stack-wrap {
    width: 100%;
  }

  /* Each card at least this wide, sharing what is left of its line. */
  .stack-wrap__card {
    flex: 1 1 200px;
  }
</style>
