<script setup lang="ts">
  import {
    CCopyButton,
    CDescriptionItem,
    CDescriptionList,
    CField,
    CInput,
  } from '../../../src';

  const ACCESS_KEY = 'AKIA2X7QJ4LMRW9TZB3E';
  const ENDPOINT = 'https://s3.eu-central.clyso.cloud';
</script>

<template>
  <div class="copy-places">
    <CDescriptionList title="Access">
      <CDescriptionItem
        label="Access key"
        kind="id"
      >
        <span class="copy-places__value">
          {{ ACCESS_KEY }}
          <CCopyButton
            :value="ACCESS_KEY"
            label="Copy access key"
            icon-only
            variant="ghost"
            size="xs"
          />
        </span>
      </CDescriptionItem>
    </CDescriptionList>

    <CField label="Endpoint">
      <CInput
        :model-value="ENDPOINT"
        readonly
      >
        <template #actions>
          <CCopyButton
            :value="ENDPOINT"
            label="Copy endpoint"
            icon-only
            variant="ghost"
            size="xs"
          />
        </template>
      </CInput>
    </CField>
  </div>
</template>

<style scoped>
  .copy-places {
    display: grid;
    gap: var(--space-5);
    width: 100%;
    max-width: 480px;
  }

  .copy-places__value {
    display: inline-flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    align-items: center;
    overflow-wrap: anywhere;
  }
</style>
