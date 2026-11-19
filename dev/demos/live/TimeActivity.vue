<script setup lang="ts">
  import { CTime } from '../../../src';

  // Times from the moment the page opened: the first moves on each second.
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
      <span>{{ event.text }}</span>
      <CTime
        class="time-activity__when"
        :value="event.at"
      />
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
    font-size: var(--fs-sm);
    list-style: none;
    color: var(--fg-1);
  }

  .time-activity li {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    justify-content: space-between;
  }

  .time-activity__when {
    color: var(--fg-3);
  }
</style>
