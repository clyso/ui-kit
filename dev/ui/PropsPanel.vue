<script setup lang="ts">
  import { controlKind, type PropMeta } from '../api';
  import DevText from './DevText.vue';

  defineProps<{ props: PropMeta[] }>();

  const state = defineModel<Record<string, unknown>>({ required: true });

  function set(name: string, value: unknown): void {
    state.value = { ...state.value, [name]: value };
  }

  function onText(name: string, event: Event): void {
    set(name, (event.target as HTMLInputElement).value);
  }

  function onNumber(name: string, event: Event): void {
    const raw = (event.target as HTMLInputElement).value;

    set(name, raw === '' ? undefined : Number(raw));
  }
</script>

<template>
  <div class="panel">
    <label
      v-for="prop in props"
      :key="prop.name"
      class="panel__field"
      :title="prop.description"
    >
      <span class="panel__label">
        {{ prop.name }}
        <span class="panel__type">{{ prop.type }}</span>
      </span>

      <select
        v-if="controlKind(prop) === 'select'"
        class="panel__control"
        :value="state[prop.name]"
        @change="set(prop.name, ($event.target as HTMLSelectElement).value)"
      >
        <option
          v-for="value in prop.values ?? []"
          :key="value"
          :value="value"
        >
          {{ value }}
        </option>
      </select>

      <input
        v-else-if="controlKind(prop) === 'switch'"
        type="checkbox"
        class="panel__switch"
        :checked="Boolean(state[prop.name])"
        @change="set(prop.name, ($event.target as HTMLInputElement).checked)"
      />

      <input
        v-else-if="controlKind(prop) === 'number'"
        type="number"
        class="panel__control"
        :value="state[prop.name] ?? ''"
        @input="onNumber(prop.name, $event)"
      />

      <input
        v-else
        type="text"
        class="panel__control"
        :value="state[prop.name] ?? ''"
        @input="onText(prop.name, $event)"
      />

      <span
        v-if="prop.description"
        class="panel__hint"
      >
        <DevText :text="prop.description" />
      </span>
    </label>
  </div>
</template>

<style scoped>
  /*
   * Deliberately native controls. The playground is where the library's own
   * components are judged, so its chrome must not be built from the thing
   * under test — a broken CInput would take the panel down with it.
   */
  .panel {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--space-4);
  }

  .panel__field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .panel__label {
    display: flex;
    gap: var(--space-2);
    align-items: baseline;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--fg-1);
  }

  .panel__type {
    overflow: hidden;
    font-family: var(--font-mono);
    font-size: var(--fs-tiny);
    font-weight: 400;
    color: var(--fg-3);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .panel__control {
    height: 30px;
    padding: 0 8px;
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    color: var(--fg-1);
    background: var(--input-bg-subtle);
    border: var(--bw-hair) solid var(--input-border);
    border-radius: var(--radius-sm);
  }

  .panel__control:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .panel__switch {
    width: 16px;
    height: 16px;
    margin: 6px 0;
    accent-color: var(--primary);
  }

  .panel__hint {
    display: -webkit-box;
    overflow: hidden;
    font-size: var(--fs-2xs);
    line-height: 1.4;
    color: var(--fg-3);
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
</style>
