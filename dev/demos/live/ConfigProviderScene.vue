<script setup lang="ts">
  import { computed, ref, useAttrs } from 'vue';
  import {
    CAlert,
    CButton,
    CConfigProvider,
    CField,
    CSelect,
    CSwitch,
    type Density,
    type Theme,
  } from '../../../src';

  defineOptions({ inheritAttrs: false });

  const attrs = useAttrs();
  const city = ref<string | null>('frankfurt');
  const versioning = ref(true);

  // `root` has no element of its own: it sets the whole page, this
  // playground included. Said here, so it does not look like a fault.
  const onRoot = computed(() => (attrs.target ?? 'root') === 'root');

  // Only the provider's own props: the playground also hands the scene
  // things for a slot, which the provider has no element to take.
  const providerProps = computed(() => ({
    theme: attrs.theme as Theme | undefined,
    density: attrs.density as Density | undefined,
    target: attrs.target as 'root' | 'self' | undefined,
    as: attrs.as as string | undefined,
  }));
</script>

<template>
  <div class="config-scene">
    <CAlert
      v-if="onRoot"
      color="info"
      title="With target root, the settings apply to the whole page"
      >The provider renders no element of its own. Its theme and density are set
      on &lt;html&gt;, so the whole playground takes them. Set target back to
      self to undo this.</CAlert
    >

    <!-- The layout is the scene's, around the provider: with `root` the
         provider renders no element to hold it. -->
    <CConfigProvider v-bind="providerProps">
      <div class="config-scene__form">
        <CField label="City">
          <CSelect
            v-model="city"
            :options="[
              { value: 'frankfurt', label: 'Frankfurt' },
              { value: 'stockholm', label: 'Stockholm' },
            ]"
          />
        </CField>
        <CSwitch v-model="versioning">Keep previous versions</CSwitch>
        <CButton variant="solid">Save</CButton>
      </div>
    </CConfigProvider>
  </div>
</template>

<style scoped>
  /* A column that may shrink below its content: the 360 px form fits a
     phone. */
  .config-scene {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
    width: 100%;
  }

  .config-scene__form {
    display: grid;
    gap: var(--space-4);
    justify-items: start;
    box-sizing: border-box;
    width: 360px;
    max-width: 100%;
    padding: var(--space-5);
  }

  .config-scene__form > :first-child {
    justify-self: stretch;
  }
</style>
