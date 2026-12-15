<script setup lang="ts">
  import { CText, CTime } from '../../../src';

  // The times count back from the moment the page opened. The first one
  // updates every second.
  const opened = Date.now();
  const EVENTS = [
    { text: 'Scrub finished on osd.14', at: opened - 20_000 },
    { text: 'Bucket photos-stockholm created', at: opened - 7 * 60_000 },
    { text: 'Quota raised for invoices', at: opened - 3 * 3600_000 },
    { text: 'Node ceph-03 drained', at: opened - 26 * 3600_000 },
  ];
</script>

<template>
  <ul class="time-activity">
    <li
      v-for="event in EVENTS"
      :key="event.text"
    >
      <CText tone="strong">{{ event.text }}</CText>
      <CText tone="muted"><CTime :value="event.at" /></CText>
    </li>
  </ul>
</template>

<style scoped>
  .time-activity {
    display: grid;
    gap: var(--space-2);
    width: 100%;
    max-width: 440px;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .time-activity li {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    justify-content: space-between;
  }
</style>
