<script setup lang="ts">
  import { computed } from 'vue';
  import {
    CBooleanIndicator,
    CDataTable,
    CText,
    CTitle,
    type TableColumn,
  } from '../../src';
  import type {
    ComponentApi,
    EventMeta,
    PropMeta,
    SlotMeta,
    TypeFieldMeta,
  } from '../api';
  import { ui } from '../i18n';
  import DevText from './DevText.vue';

  defineProps<{ api: ComponentApi }>();

  // The kit's own table, like every part of the playground. Code columns
  // wrap: a long union must not push the page sideways.
  const NAME = { minWidth: '9rem', width: '18%' };
  const CODE = { minWidth: '11rem', width: '30%' };

  const propColumns = computed<TableColumn<PropMeta>[]>(() => [
    { key: 'name', label: ui.value.api.prop, ...NAME },
    { key: 'type', label: ui.value.api.type, ...CODE },
    {
      key: 'default',
      label: ui.value.api.default,
      minWidth: '6rem',
      width: '12%',
    },
    { key: 'description', label: ui.value.api.description, minWidth: '14rem' },
  ]);

  const eventColumns = computed<TableColumn<EventMeta>[]>(() => [
    { key: 'name', label: ui.value.api.event, ...NAME },
    { key: 'payload', label: ui.value.api.payload, ...CODE },
    { key: 'description', label: ui.value.api.description, minWidth: '14rem' },
  ]);

  const slotColumns = computed<TableColumn<SlotMeta>[]>(() => [
    { key: 'name', label: ui.value.api.slot, ...NAME },
    { key: 'props', label: ui.value.api.props, ...CODE },
    { key: 'description', label: ui.value.api.description, minWidth: '14rem' },
  ]);

  const fieldColumns = computed<TableColumn<TypeFieldMeta>[]>(() => [
    { key: 'name', label: ui.value.api.field, ...NAME },
    { key: 'type', label: ui.value.api.type, ...CODE },
    {
      key: 'required',
      label: ui.value.api.required,
      minWidth: '6rem',
      width: '10%',
    },
    { key: 'description', label: ui.value.api.description, minWidth: '14rem' },
  ]);
</script>

<template>
  <div class="api">
    <CText tag="p">
      <DevText :text="api.native" />
    </CText>

    <CDataTable
      v-if="api.props.length"
      :columns="propColumns"
      :data="api.props"
      row-key="name"
      :aria-label="ui.api.props"
      density="compact"
    >
      <template #cell-name="{ row }">
        <CText
          class="api__code"
          size="sm"
          tone="strong"
          mono
          >{{ row.name }}</CText
        >
      </template>
      <template #cell-type="{ row }">
        <CText
          class="api__code"
          size="sm"
          tone="muted"
          mono
          >{{ row.type }}</CText
        >
      </template>
      <template #cell-default="{ row }">
        <CText
          class="api__code"
          size="sm"
          tone="muted"
          mono
          >{{ row.default ?? '—' }}</CText
        >
      </template>
      <template #cell-description="{ row }">
        <DevText :text="row.description" />
      </template>
    </CDataTable>

    <CDataTable
      v-if="api.events.length"
      :columns="eventColumns"
      :data="api.events"
      row-key="name"
      :aria-label="ui.api.events"
      density="compact"
    >
      <template #cell-name="{ row }">
        <CText
          class="api__code"
          size="sm"
          tone="strong"
          mono
          >{{ row.name }}</CText
        >
      </template>
      <template #cell-payload="{ row }">
        <CText
          class="api__code"
          size="sm"
          tone="muted"
          mono
          >{{ row.payload }}</CText
        >
      </template>
      <template #cell-description="{ row }">
        <DevText :text="row.description" />
      </template>
    </CDataTable>

    <CDataTable
      v-if="api.slots.length"
      :columns="slotColumns"
      :data="api.slots"
      row-key="name"
      :aria-label="ui.api.slots"
      density="compact"
    >
      <template #cell-name="{ row }">
        <CText
          class="api__code"
          size="sm"
          tone="strong"
          mono
          >{{ row.name }}</CText
        >
      </template>
      <template #cell-props="{ row }">
        <CText
          class="api__code"
          size="sm"
          tone="muted"
          mono
          >{{ row.props ?? '—' }}</CText
        >
      </template>
      <template #cell-description="{ row }">
        <DevText :text="row.description" />
      </template>
    </CDataTable>

    <section
      v-for="type in api.types"
      :id="`type-${type.name}`"
      :key="type.name"
      class="api__type"
    >
      <CTitle
        class="api__type-title"
        :level="6"
        tag="h3"
        font="sans"
      >
        <code>{{ type.name }}</code>
      </CTitle>

      <CText
        v-if="type.description"
        tag="p"
      >
        <DevText :text="type.description" />
      </CText>

      <CText
        v-if="type.alias"
        class="api__alias"
        tag="div"
        size="sm"
        tone="strong"
        mono
        >{{ type.alias }}</CText
      >

      <CDataTable
        v-else-if="type.fields"
        :columns="fieldColumns"
        :data="type.fields"
        row-key="name"
        :aria-label="type.name"
        density="compact"
      >
        <template #cell-name="{ row }">
          <CText
            class="api__code"
            size="sm"
            tone="strong"
            mono
            >{{ row.name }}</CText
          >
        </template>
        <template #cell-type="{ row }">
          <CText
            class="api__code"
            size="sm"
            tone="muted"
            mono
            >{{ row.type }}</CText
          >
        </template>
        <template #cell-required="{ row }">
          <CBooleanIndicator
            :value="!!row.required"
            size="sm"
          />
        </template>
        <template #cell-description="{ row }">
          <DevText :text="row.description" />
        </template>
      </CDataTable>
    </section>
  </div>
</template>

<style scoped>
  .api {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  /* Code in the table wraps anywhere: a long type stays in its column. */
  .api__code {
    overflow-wrap: anywhere;
  }

  .api__type {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .api .api__type-title {
    margin: var(--space-2) 0 0;
  }

  .api__type-title code {
    font-family: var(--font-mono);
  }

  .api__alias {
    align-self: flex-start;
    padding: var(--space-1) var(--space-2);
    overflow-wrap: anywhere;
    background: var(--bg-deep);
    border-radius: var(--radius-sm);
  }
</style>
