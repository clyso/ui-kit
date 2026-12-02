<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CLogViewer, CResult, CText } from '../../../src';
  import { logLines } from '../log-data';

  const lines = logLines(30);
  const search = ref('osd.31');
</script>

<template>
  <CLogViewer
    v-model:search="search"
    :lines="lines"
    :height="220"
    aria-label="Migration Frankfurt → Stockholm"
  >
    <template #empty>
      <CResult
        size="sm"
        icon="search"
        :title="lines.length ? 'No lines match' : 'No lines yet'"
      >
        Nothing in the last {{ lines.length }} lines mentions
        <CText
          tone="strong"
          strong
          >“{{ search }}”</CText
        >.
        <template #actions>
          <CButton
            size="sm"
            @click="search = ''"
            >Clear search</CButton
          >
        </template>
      </CResult>
    </template>
  </CLogViewer>
</template>
