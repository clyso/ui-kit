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
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="event in api.events"
          :key="event.name"
        >
          <td class="api__mono">{{ event.name }}</td>
          <td class="api__mono api__muted">{{ event.payload }}</td>
          <td><DevText :text="event.description" /></td>
        </tr>
      </tbody>
    </table>

    <table
      v-if="api.slots.length"
      class="api__table"
    >
      <thead>
        <tr>
          <th>Slot</th>
          <th>Props</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="slot in api.slots"
          :key="slot.name"
        >
          <td class="api__mono">{{ slot.name }}</td>
          <td class="api__mono api__muted">{{ slot.props ?? '—' }}</td>
          <td><DevText :text="slot.description" /></td>
        </tr>
      </tbody>
    </table>

    <section
      v-for="type in api.types"
      :id="`type-${type.name}`"
      :key="type.name"
      class="api__type"
    >
      <h3 class="api__type-title">
        <code>{{ type.name }}</code>
      </h3>

      <p
        v-if="type.description"
        class="api__type-desc"
      >
        <DevText :text="type.description" />
      </p>

      <code
        v-if="type.alias"
        class="api__alias"
        >{{ type.alias }}</code
      >

      <table
        v-else-if="type.fields"
        class="api__table"
      >
        <thead>
          <tr>
            <th>Field</th>
            <th>Type</th>
            <th>Required</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="field in type.fields"
            :key="field.name"
          >
            <td class="api__mono">{{ field.name }}</td>
            <td class="api__mono api__muted">{{ field.type }}</td>
            <td class="api__muted">{{ field.required ? 'yes' : 'no' }}</td>
            <td><DevText :text="field.description" /></td>
          </tr>
        </tbody>
      </table>
    </section>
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
    overflow-wrap: anywhere;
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

  /* Phone: four columns do not fit, so each prop becomes a stacked block. */
  @media (max-width: 767px) {
    .api__table,
    .api__table tbody,
    .api__table tr,
    .api__table td {
      display: block;
    }

    .api__table thead {
      display: none;
    }

    .api__table tr {
      padding: var(--space-3) 0;
      border-bottom: var(--bw-hair) solid var(--border);
    }

    .api__table td {
      padding: 2px 0;
      white-space: normal;
      border: none;
    }
  }

  .api__type {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .api__type-title {
    margin: var(--space-2) 0 0;
    font-family: var(--font-sans);
    font-size: var(--fs-base);
    font-weight: 600;
    color: var(--fg-1);
  }

  .api__type-title code {
    font-family: var(--font-mono);
  }

  .api__type-desc {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }

  .api__alias {
    align-self: flex-start;
    padding: var(--space-1) var(--space-2);
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--fg-1);
    overflow-wrap: anywhere;
    background: var(--bg-deep);
    border-radius: var(--radius-sm);
  }
</style>
