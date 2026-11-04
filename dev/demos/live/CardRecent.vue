<script setup lang="ts">
  import { CButton, CCard, CTag } from '../../../src';

  const TASKS = [
    {
      name: 'Upgrade to Ceph 18.2.7',
      cluster: 'Production',
      took: '4m 12s',
      done: true,
    },
    {
      name: 'Rebuild the bucket index',
      cluster: 'Backup',
      took: '0m 48s',
      done: false,
    },
    { name: 'Weekly scrub', cluster: 'Analytics', took: '12m 03s', done: true },
  ];
</script>

<template>
  <CCard
    class="card-recent"
    title="Recent tasks"
    meta="last 24 h"
    flush
  >
    <template #extra>
      <CButton
        variant="ghost"
        size="xs"
        >View all</CButton
      >
    </template>

    <table class="card-recent__table">
      <thead>
        <tr>
          <th>Task</th>
          <th>Cluster</th>
          <th class="card-recent__right">Took</th>
          <th>State</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="task in TASKS"
          :key="task.name"
        >
          <td>{{ task.name }}</td>
          <td>{{ task.cluster }}</td>
          <td class="card-recent__right">{{ task.took }}</td>
          <td>
            <CTag
              :type="task.done ? 'success' : 'error'"
              dot
              >{{ task.done ? 'Done' : 'Failed' }}</CTag
            >
          </td>
        </tr>
      </tbody>
    </table>
  </CCard>
</template>

<style scoped>
  .card-recent {
    width: 100%;
  }

  .card-recent__table {
    width: 100%;
    font-size: var(--fs-sm);
    border-collapse: collapse;
  }

  .card-recent__table th,
  .card-recent__table td {
    padding: var(--d-cell-py) var(--card-px);
    text-align: left;
    white-space: nowrap;
    border-bottom: var(--bw-hair) solid var(--border);
  }

  .card-recent__table th {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--fg-3);
  }

  .card-recent__table tr:last-child td {
    border-bottom: none;
  }

  .card-recent__table .card-recent__right {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
</style>
