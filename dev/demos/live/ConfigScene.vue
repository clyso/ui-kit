<script setup lang="ts">
  import { computed, reactive, ref, useAttrs } from 'vue';
  import {
    CConfigSurface,
    CField,
    CInput,
    CInputNumber,
    CSelect,
    CSwitch,
    useToast,
    type DriftEntry,
  } from '../../../src';
  import { POLICY, policyYaml, type Policy } from '../patterns-data';

  // The form is the app's; the surface shows it as YAML and as a diff, and
  // writes the YAML. Apply makes the draft the applied policy.
  defineOptions({ inheritAttrs: false });

  const attrs = useAttrs();
  const toast = useToast();

  const applied = ref<Policy>({ ...POLICY });
  const draft = reactive<Policy>({ ...POLICY, interval: '15s' });
  const running = ref(false);
  const drifted = ref(false);

  const DRIFT: DriftEntry[] = [
    { key: 'spec.interval', git: '60s', live: '5s' },
    { key: 'spec.pauseOnLag', git: 'false', live: 'true' },
  ];

  // The playground's props (and its `view` with its listener) go through,
  // so its controls work; the scene owns only the YAML and the run.
  const props = computed(() => {
    const { text: _text, ...rest } = attrs;

    return rest;
  });

  function showForm(): void {
    (attrs['onUpdate:view'] as ((view: string) => void) | undefined)?.('form');
  }

  // What Apply wrote, taken at the click: the form is read-only meanwhile.
  function apply(): void {
    const written = { ...draft };

    running.value = true;
    window.setTimeout(() => {
      applied.value = written;
      running.value = false;
      showForm();
      toast.success({ title: 'Replication policy applied' });
    }, 900);
  }

  function discard(): void {
    Object.assign(draft, applied.value);
  }
</script>

<template>
  <div class="config-scene">
    <CConfigSurface
      v-bind="props"
      :yaml="policyYaml(draft)"
      :applied="policyYaml(applied)"
      :drift="drifted ? DRIFT : (props.drift as DriftEntry[] | undefined)"
      :loading="running || Boolean(props.loading)"
      @apply="apply"
      @discard="discard"
      @adopt="drifted = false"
      @reconcile="drifted = false"
    >
      <template #form="{ readonly }">
        <div class="config-scene__form">
          <CField label="Mode">
            <CSelect
              v-model="draft.mode"
              :options="[
                { value: 'async', label: 'async' },
                { value: 'sync', label: 'sync' },
              ]"
              :disabled="readonly"
            />
          </CField>
          <CField
            label="Interval"
            hint="How often to push"
          >
            <CInput
              v-model="draft.interval"
              :readonly="readonly"
            />
          </CField>
          <CField label="Batch size">
            <CInput
              v-model="draft.batchSize"
              :readonly="readonly"
            />
          </CField>
          <CField label="Retries">
            <CInputNumber
              v-model="draft.retries"
              :min="0"
              :max="20"
              :disabled="readonly"
            />
          </CField>
          <label class="config-scene__switch">
            <CSwitch
              v-model="draft.compress"
              :disabled="readonly"
            />
            Compress on the wire
          </label>
          <label class="config-scene__switch">
            <CSwitch
              v-model="draft.pauseOnLag"
              :disabled="readonly"
            />
            Pause when the target lags
          </label>
        </div>
      </template>
    </CConfigSurface>

    <label class="config-scene__switch config-scene__drift">
      <CSwitch v-model="drifted" />
      Show drift from Git
    </label>
  </div>
</template>

<style scoped>
  .config-scene {
    display: grid;
    gap: var(--space-4);
    width: 100%;
  }

  .config-scene__form {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--space-4);
  }

  .config-scene__switch {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    font-size: var(--fs-sm);
    color: var(--fg-1);
  }

  .config-scene__drift {
    justify-self: start;
    color: var(--fg-2);
  }
</style>
