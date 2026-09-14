<script setup lang="ts">
  import type { ComponentApi } from '../api';
  import DevText from './DevText.vue';

  defineProps<{ api: ComponentApi }>();
</script>

<template>
  <div class="api">
    <table
      v-if="api.props.length"
      class="api__table"
    >
      <thead>
        <tr>
          <th>Prop</th>
          <th>Type</th>
          <th>Default</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="prop in api.props"
          :key="prop.name"
        >
          <td class="api__mono">{{ prop.name }}</td>
          <td class="api__mono api__muted">{{ prop.type }}</td>
          <td class="api__mono api__muted">{{ prop.default ?? '—' }}</td>
          <td><DevText :text="prop.description" /></td>
        </tr>
      </tbody>
    </table>

    <table
      v-if="api.events.length"
      class="api__table"
    >
      <thead>
        <tr>
          <th>Event</th>
          <th>Payload</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="event in api.events"
          :key="event.name"
        >
          <td class="api__mono">{{ event.name }}</td>
          <td class="api__mono api__muted">{{ event.payload }}</td>
        </tr>
      </tbody>
    </table>

    <p
      v-if="api.slots.length"
      class="api__slots"
    >
      Slots:
      <code
        v-for="slot in api.slots"
        :key="slot"
        class="api__slot"
        >{{ slot }}</code
      >
    </p>
  </div>
</template>

<style scoped>
  .api {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .api__table {
    width: 100%;
    font-size: var(--fs-sm);
    border-collapse: collapse;
  }

  .api__table th {
    padding: var(--d-cell-py) var(--d-cell-px);
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    font-weight: 700;
    letter-spacing: var(--tracking-loose);
    text-align: left;
    text-transform: uppercase;
    color: var(--fg-3);
    background: var(--row-zebra);
    border-bottom: var(--bw-hair) solid var(--border);
  }

  .api__table td {
    padding: var(--d-cell-py) var(--d-cell-px);
    line-height: 1.5;
    color: var(--fg-2);
    vertical-align: top;
    border-top: var(--bw-hair) solid var(--line);
  }

  .api__mono {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    white-space: nowrap;
  }

  .api__muted {
    color: var(--fg-3);
  }

  .api__slots {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }

  .api__slot {
    margin-left: var(--space-2);
    padding: 1px 6px;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    background: var(--bg-deep);
    border-radius: var(--radius-sm);
  }
</style>
