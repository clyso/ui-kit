<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CCard, CCodeBlock, CCollapseTransition } from '../../src';
  import DevText from './DevText.vue';

  const props = withDefaults(
    defineProps<{
      title: string;
      description?: string;
      code?: string;
      /** Show the code without waiting for the toggle. */
      openCode?: boolean;
      /** Line the items up at the top, for items of different heights. */
      alignTop?: boolean;
    }>(),
    {
      description: undefined,
      code: undefined,
      openCode: false,
      alignTop: false,
    },
  );

  const showCode = ref(props.openCode);
</script>

<template>
  <CCard
    class="card"
    variant="plain"
  >
    <template #title>
      <h3 class="card__title">{{ title }}</h3>
    </template>

    <template
      v-if="code"
      #extra
    >
      <CButton
        variant="secondary"
        size="xs"
        :aria-expanded="showCode"
        @click="showCode = !showCode"
      >
        {{ showCode ? 'Hide code' : 'Code' }}
      </CButton>
    </template>

    <template
      v-if="description"
      #description
    >
      <DevText :text="description" />
    </template>

    <div
      class="card__preview"
      :class="{ 'card__preview--top': alignTop }"
    >
      <slot></slot>
    </div>

    <CCollapseTransition
      v-if="code"
      :show="showCode"
      class="card__code"
    >
      <CCodeBlock
        :code="code"
        language="vue"
      />
    </CCollapseTransition>

    <div
      v-if="$slots.footer"
      class="card__footer"
    >
      <slot name="footer"></slot>
    </div>
  </CCard>
</template>

<style scoped>
  .card__title {
    margin: 0;
    font: inherit;
  }

  .card__preview {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: flex-end;
  }

  .card__preview--top {
    align-items: flex-start;
  }

  .card__code {
    padding-top: var(--space-5);
  }

  /* The playground's controls run to the card's edges at its foot. */
  .card__footer {
    margin: var(--space-5) calc(-1 * var(--card-pad)) calc(-1 * var(--card-pad));
  }
</style>
