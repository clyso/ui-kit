<script setup lang="ts">
  import { computed } from 'vue';
  import {
    CField,
    CInput,
    CInputNumber,
    CSelect,
    CSwitch,
    type SelectOption,
  } from '../../src';
  import { controlKind, type PropMeta } from '../api';
  import DevText from './DevText.vue';

  const properties = defineProps<{ props: PropMeta[] }>();

  const editable = computed(() =>
    properties.props.filter((prop) => controlKind(prop) !== 'none'),
  );

  const state = defineModel<Record<string, unknown>>({ required: true });

  function set(name: string, value: unknown): void {
    state.value = { ...state.value, [name]: value };
  }

  // A prop that takes a number as well as a string gets a number when one
  // is typed, as an app would pass it: `:value="1204331"`, grouped.
  function typed(prop: PropMeta, text: string): string | number {
    return /\bnumber\b/.test(prop.type) && /^-?\d+(\.\d+)?$/.test(text.trim())
      ? Number(text)
      : text;
  }

  function optionsOf(prop: PropMeta): SelectOption[] {
    return (prop.values ?? []).map((value) => ({ value, label: value }));
  }

  // `true`, `false` and `null` (not known) as the select's three options.
  const TRISTATE: SelectOption[] = ['true', 'false', 'null'].map((value) => ({
    value,
    label: value,
  }));

  function tristateOf(value: unknown): string | null {
    return value === undefined ? null : String(value);
  }

  function fromTristate(value: unknown): boolean | null | undefined {
    return value === 'true'
      ? true
      : value === 'false'
        ? false
        : value === 'null'
          ? null
          : undefined;
  }

  function numberOf(value: unknown): number | null {
    return typeof value === 'number' ? value : null;
  }
</script>

<template>
  <div class="panel">
    <CField
      v-for="prop in editable"
      :id="`prop-${prop.name}`"
      :key="prop.name"
      class="panel__field"
    >
      <template #label>
        {{ prop.name }}
        <span class="panel__type">{{ prop.type }}</span>
      </template>

      <template
        v-if="prop.description"
        #hint
      >
        <span class="panel__hint">
          <DevText :text="prop.description" />
        </span>
      </template>

      <CSelect
        v-if="controlKind(prop) === 'select'"
        size="sm"
        :options="optionsOf(prop)"
        :model-value="(state[prop.name] as string | undefined) ?? null"
        @update:model-value="set(prop.name, $event ?? undefined)"
      />

      <CSwitch
        v-else-if="controlKind(prop) === 'switch'"
        class="panel__switch"
        :model-value="Boolean(state[prop.name])"
        @update:model-value="set(prop.name, $event)"
      />

      <CSelect
        v-else-if="controlKind(prop) === 'tristate'"
        size="sm"
        :options="TRISTATE"
        :model-value="tristateOf(state[prop.name])"
        @update:model-value="set(prop.name, fromTristate($event))"
      />

      <CInputNumber
        v-else-if="controlKind(prop) === 'number'"
        size="sm"
        :model-value="numberOf(state[prop.name])"
        @update:model-value="
          set(
            prop.name,
            $event ?? (/\bnull\b/.test(prop.type) ? null : undefined),
          )
        "
      />

      <CInput
        v-else
        size="sm"
        :model-value="String(state[prop.name] ?? '')"
        @update:model-value="set(prop.name, typed(prop, $event))"
      />
    </CField>
  </div>
</template>

<style scoped>
  /*
   * Each prop is a CField: its name and type are the label, its description
   * the hint. The playground is built from the library it shows.
   */
  .panel {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
    gap: var(--space-4);
  }

  .panel__switch {
    align-self: flex-start;
    min-height: var(--inp-h-sm);
  }

  /* A long type is cut to the line; the hint below has it whole. */
  .panel__field :deep(.c-field__label) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .panel__type {
    margin-left: var(--space-1);
    font-family: var(--font-mono);
    font-weight: 400;
    color: var(--fg-3);
  }

  /* The hint is read whole: never cut. */
  .panel__hint {
    overflow-wrap: anywhere;
  }
</style>
