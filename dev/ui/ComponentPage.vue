<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { API, defaultState } from '../api';
  import { DEMOS } from '../registry';
  import { buildSnippet } from '../snippet';
  import type { DemoItem } from '../types';
  import ApiTable from './ApiTable.vue';
  import DemoCard from './DemoCard.vue';
  import DevText from './DevText.vue';
  import IconStar from './IconStar.vue';
  import PropsPanel from './PropsPanel.vue';

  const props = defineProps<{ name: string }>();

  const demo = computed(() => DEMOS[props.name]);
  const api = computed(() => API[props.name]);

  const state = ref<Record<string, unknown>>(defaultState(props.name));
  const children = ref(demo.value?.children ?? '');
  const withIcon = ref(false);

  watch(
    () => props.name,
    (name) => {
      state.value = defaultState(name);
      children.value = DEMOS[name]?.children ?? '';
    },
  );

  // An icon-only button has nothing but the icon, so the slot is forced there.
  const playgroundSlots = computed(() =>
    withIcon.value || state.value.iconOnly ? ['icon'] : [],
  );

  const playgroundChildren = computed(() =>
    state.value.iconOnly ? undefined : children.value,
  );

  const snippet = computed(() =>
    buildSnippet({
      name: props.name,
      props: api.value?.props ?? [],
      state: state.value,
      children: playgroundChildren.value,
      slots: playgroundSlots.value,
    }),
  );

  function exampleCode(items: DemoItem[]): string {
    return items
      .map((item) =>
        buildSnippet({
          name: props.name,
          props: api.value?.props ?? [],
          state: { ...defaultState(props.name), ...item.props },
          children: item.children,
          slots: item.slots,
        }),
      )
      .join('\n');
  }
</script>

<template>
  <article
    v-if="demo && api"
    class="page"
  >
    <header class="page__head">
      <h1 class="page__title">{{ demo.name }}</h1>
      <p class="page__summary">
        <DevText :text="demo.summary" />
      </p>
    </header>

    <DemoCard
      title="Playground"
      :code="snippet"
      open-code
    >
      <component
        :is="demo.component"
        v-bind="state"
      >
        <template
          v-if="playgroundSlots.includes('icon')"
          #icon
        >
          <IconStar />
        </template>

        {{ playgroundChildren }}
      </component>

      <template #footer>
        <div class="page__panel">
          <div class="page__slots">
            <label class="page__slot">
              <span class="page__slot-label">default slot</span>
              <input
                v-model="children"
                type="text"
                class="page__slot-input"
              />
            </label>

            <label
              v-if="api.slots.includes('icon')"
              class="page__slot page__slot--switch"
            >
              <span class="page__slot-label">icon slot</span>
              <input
                v-model="withIcon"
                type="checkbox"
                class="page__slot-switch"
              />
            </label>
          </div>

          <PropsPanel
            v-model="state"
            :props="api.props"
          />
        </div>
      </template>
    </DemoCard>

    <DemoCard
      v-for="example in demo.examples"
      :key="example.title"
      :title="example.title"
      :description="example.description"
      :code="exampleCode(example.items)"
    >
      <div
        v-for="(item, index) in example.items"
        :key="index"
        class="page__item"
        :class="{ 'page__item--block': item.props?.block }"
      >
        <component
          :is="demo.component"
          v-bind="item.props"
        >
          <template
            v-if="item.slots?.includes('icon')"
            #icon
          >
            <IconStar />
          </template>

          {{ item.children }}
        </component>

        <span
          v-if="item.label"
          class="page__item-label"
          >{{ item.label }}</span
        >
      </div>
    </DemoCard>

    <section class="page__api">
      <h2 class="page__api-title">API</h2>
      <ApiTable :api="api" />
    </section>
  </article>
</template>

<style scoped>
  .page {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .page__title {
    margin: 0 0 var(--space-2);
    font-size: var(--fs-h2);
  }

  .page__summary {
    max-width: 68ch;
    margin: 0;
    font-size: var(--fs-base);
    line-height: 1.6;
    color: var(--fg-2);
  }

  .page__panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-5);
    border-top: var(--bw-hair) solid var(--border);
  }

  .page__slots {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-5);
    align-items: flex-start;
  }

  .page__slot {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-width: 320px;
  }

  .page__slot-label {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--fg-1);
  }

  .page__slot-input {
    height: 30px;
    padding: 0 8px;
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    color: var(--fg-1);
    background: var(--input-bg-subtle);
    border: var(--bw-hair) solid var(--input-border);
    border-radius: var(--radius-sm);
  }

  .page__slot-switch {
    width: 16px;
    height: 16px;
    margin: 6px 0;
    accent-color: var(--primary);
  }

  .page__item {
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: flex-start;
  }

  .page__item--block {
    flex: 1 0 100%;
  }

  .page__item-label {
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--fg-3);
  }

  .page__api-title {
    margin: 0 0 var(--space-4);
    font-size: var(--fs-h4);
  }
</style>
