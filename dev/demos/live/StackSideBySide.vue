<script setup lang="ts">
  import { CIcon, CStack, CText, type IconName } from '../../../src';

  const events: { icon: IconName; title: string; where: string }[] = [
    {
      icon: 'warning',
      title: 'OSD 14 is down',
      where: 'osd-host-07 · 12 min ago',
    },
    {
      icon: 'refresh',
      title: 'Rebalancing placement groups',
      where: 'ceph-prod-fra · 9 min ago',
    },
    {
      icon: 'check-circle',
      title: 'Scrub finished on pool rgw',
      where: 'ceph-prod-fra · 1 h ago',
    },
  ];
</script>

<template>
  <CStack
    tag="ul"
    gap="4"
    aria-label="Recent events"
    class="stack-side"
  >
    <CStack
      v-for="event in events"
      :key="event.title"
      tag="li"
      direction="horizontal"
      gap="3"
      align="start"
    >
      <CIcon
        :name="event.icon"
        size="lg"
      />
      <CStack gap="1">
        <CText tone="strong">{{ event.title }}</CText>
        <CText
          size="sm"
          tone="muted"
          >{{ event.where }}</CText
        >
      </CStack>
    </CStack>
  </CStack>
</template>

<style scoped>
  .stack-side {
    width: min(520px, 100%);
  }
</style>
