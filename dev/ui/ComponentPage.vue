<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import {
    CCollapseTransition,
    CField,
    CIcon,
    CInput,
    CSwitch,
    useDensity,
    useTheme,
  } from '../../src';
  import { API, defaultState, parseDefault } from '../api';
  import { DEMOS } from '../registry';
  import { buildSnippet, sourceCode } from '../snippet';
  import type { DemoItem } from '../types';
  import ApiTable from './ApiTable.vue';
  import DemoCard from './DemoCard.vue';
  import DevText from './DevText.vue';
  import IconStar from './IconStar.vue';
  import PropsPanel from './PropsPanel.vue';

  const props = defineProps<{ name: string }>();

  const demo = computed(() => DEMOS[props.name]);
  const api = computed(() => API[props.name]);

  function initialState(name: string): Record<string, unknown> {
    return { ...defaultState(name), ...DEMOS[name]?.playgroundProps };
  }

  const state = ref<Record<string, unknown>>(initialState(props.name));

  // A whole-screen component is played with in a frame like its first
  // example's; the props set here travel in the frame's address.
  const playgroundFrame = computed(() => demo.value?.frames?.[0]);

  const playgroundQuery = computed(() => {
    const changed = Object.fromEntries(
      Object.entries(state.value).filter(
        ([name, value]) =>
          value !== undefined &&
          value !== '' &&
          value !==
            parseDefault(
              api.value?.props.find((prop) => prop.name === name)?.default ??
                null,
            ),
      ),
    );
    const params = new URLSearchParams(playgroundFrame.value?.query ?? '');

    params.set('props', JSON.stringify(changed));

    return params.toString();
  });

  const { theme } = useTheme();
  const { density } = useDensity();

  // The frame follows the playground's theme and density: it is reloaded
  // with them in its URL whenever either changes.
  function frameSrc(query = ''): string {
    const params = new URLSearchParams(query);

    params.set('preview', props.name);
    params.set('theme', theme.value);
    params.set('density', density.value);

    return `${window.location.pathname}?${params}`;
  }

  const panelProps = computed(() =>
    (api.value?.props ?? []).map((prop) => {
      const options = demo.value?.propOptions?.[prop.name];

      return options ? { ...prop, values: [...options] } : prop;
    }),
  );
  const CONTROLS_KEY = 'playground-controls-open';

  function readControlsOpen(): boolean {
    try {
      return localStorage.getItem(CONTROLS_KEY) === 'true';
    } catch {
      return false;
    }
  }

  // Closed at first, so the component leads the page; once opened, the
  // controls stay open from page to page.
  const showControls = ref(readControlsOpen());

  function toggleControls(): void {
    showControls.value = !showControls.value;

    try {
      localStorage.setItem(CONTROLS_KEY, String(showControls.value));
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  }

  function hasSlot(slot: string): boolean {
    return !!api.value?.slots.some((each) => each.name === slot);
  }

  const children = ref(demo.value?.children ?? '');
  const withIcon = ref(false);

  function hasModelValue(name: string | undefined): boolean {
    return (
      !!name && !!API[name]?.props.some((prop) => prop.name === 'modelValue')
    );
  }

  // What is typed into an example stays there, keyed by the example.
  const models = ref<Record<string, unknown>>({});

  function withModel(
    bound: Record<string, unknown> | undefined,
    key: string,
    name: string | undefined,
  ): Record<string, unknown> | undefined {
    if (!hasModelValue(name)) {
      return bound;
    }

    return {
      ...bound,
      modelValue: key in models.value ? models.value[key] : bound?.modelValue,
      'onUpdate:modelValue': (value: unknown) => {
        models.value[key] = value;
      },
    };
  }

  // Every `v-model` the component has (`modelValue`, `show`) writes back to
  // the playground's state, so the panel follows a modal closed with Esc.
  const playgroundBindings = computed(() => {
    const listeners = Object.fromEntries(
      (api.value?.events ?? [])
        .map((event) => event.name.match(/^update:(\w+)$/)?.[1])
        .filter((prop): prop is string => prop !== undefined)
        .map((prop) => [
          `onUpdate:${prop}`,
          (value: unknown) => {
            state.value = { ...state.value, [prop]: value };
          },
        ]),
    );

    return { ...state.value, ...listeners };
  });

  function controlBindings(
    item: DemoItem | undefined,
    key: string,
  ): Record<string, unknown> | undefined {
    const control = demo.value?.control;

    return withModel(
      { ...control?.props, ...item?.controlProps },
      key,
      control?.name,
    );
  }

  function controlCode(item?: DemoItem): string | undefined {
    const control = demo.value?.control;

    if (!control) {
      return undefined;
    }

    return buildSnippet({
      name: control.name,
      props: API[control.name]?.props ?? [],
      state: {
        ...defaultState(control.name),
        ...control.props,
        ...item?.controlProps,
      },
    });
  }

  watch(
    () => props.name,
    (name) => {
      state.value = initialState(name);
      children.value = DEMOS[name]?.children ?? '';
      models.value = {};
    },
  );

  const playgroundSlots = computed(() => (withIcon.value ? ['icon'] : []));

  const playgroundChildren = computed(() => children.value || undefined);

  const snippet = computed(() =>
    buildSnippet({
      name: props.name,
      props: api.value?.props ?? [],
      state: state.value,
      children:
        controlCode() ?? demo.value?.slotCode ?? playgroundChildren.value,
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
          children: controlCode(item) ?? item.children,
          slots: item.slots,
          slotText: {
            ...item.slotText,
            ...Object.fromEntries(
              Object.entries(item.slotContent ?? {}).map(([slot, content]) => [
                slot,
                content.code,
              ]),
            ),
          },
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
      v-if="demo.playground !== false"
      title="Playground"
      :code="snippet"
      open-code
    >
      <div
        v-if="playgroundFrame"
        class="page__frame-wrap"
      >
        <iframe
          class="page__frame"
          title="Playground"
          :src="frameSrc(playgroundQuery)"
          :style="{
            width: playgroundFrame.width
              ? `${playgroundFrame.width}px`
              : '100%',
            height: `${playgroundFrame.height}px`,
          }"
        ></iframe>
      </div>

      <div
        v-else
        class="page__playground"
        :style="demo.playgroundStyle"
      >
        <component
          :is="demo.scene"
          v-if="demo.scene"
          v-bind="playgroundBindings"
          :text="playgroundChildren"
        />
        <component
          :is="demo.component"
          v-else
          v-bind="playgroundBindings"
        >
          <template
            v-if="playgroundSlots.includes('icon')"
            #icon
          >
            <IconStar />
          </template>

          <component
            :is="demo.control.component"
            v-if="demo.control"
            v-bind="controlBindings(undefined, 'playground')"
          />
          <template v-else>{{ playgroundChildren }}</template>
        </component>
      </div>

      <template #footer>
        <div
          class="page__controls"
          :class="{ 'page__controls--open': showControls }"
        >
          <button
            type="button"
            class="page__controls-toggle"
            aria-controls="playground-controls"
            :aria-expanded="showControls"
            @click="toggleControls"
          >
            <CIcon
              class="page__controls-chevron"
              name="chevron-right"
            />
            Props
            <span class="page__controls-count">{{ panelProps.length }}</span>
          </button>

          <CCollapseTransition :show="showControls">
            <div
              id="playground-controls"
              class="page__panel"
            >
              <div class="page__slots">
                <CField
                  v-if="hasSlot('default') && demo.children !== undefined"
                  class="page__slot"
                >
                  <template #label>
                    default <span class="page__slot-kind">slot</span>
                  </template>

                  <CInput
                    v-model="children"
                    size="sm"
                  />
                </CField>

                <CField
                  v-if="hasSlot('icon')"
                  class="page__slot"
                >
                  <template #label>
                    icon <span class="page__slot-kind">slot</span>
                  </template>

                  <CSwitch
                    v-model="withIcon"
                    class="page__slot-switch"
                  />
                </CField>
              </div>

              <PropsPanel
                v-model="state"
                :props="panelProps"
              />
            </div>
          </CCollapseTransition>
        </div>
      </template>
    </DemoCard>

    <DemoCard
      v-for="frame in demo.frames ?? []"
      :key="frame.title"
      :title="frame.title"
      :description="frame.description"
    >
      <div class="page__frame-wrap">
        <iframe
          :key="`${theme}-${density}`"
          class="page__frame"
          :title="frame.title"
          :src="frameSrc(frame.query)"
          :style="{
            width: frame.width ? `${frame.width}px` : '100%',
            height: `${frame.height}px`,
          }"
        ></iframe>
      </div>
    </DemoCard>

    <DemoCard
      v-for="example in demo.examples"
      :key="example.title"
      :title="example.title"
      :description="example.description"
      :code="
        example.live
          ? sourceCode(example.live.source)
          : exampleCode(example.items)
      "
      :align-top="example.alignTop"
    >
      <component
        :is="example.live.component"
        v-if="example.live"
      />

      <div
        v-for="(item, index) in example.items"
        :key="index"
        class="page__item"
        :class="{ 'page__item--block': item.props?.block }"
      >
        <span
          class="page__context"
          :style="item.context?.style"
        >
          <component
            :is="demo.component"
            v-bind="withModel(item.props, `${example.title}-${index}`, name)"
          >
            <template
              v-if="item.slots?.includes('icon')"
              #icon
            >
              <IconStar />
            </template>

            <template
              v-for="(text, slot) in item.slotText"
              :key="slot"
              #[slot]
              >{{ text }}</template
            >

            <template
              v-for="(content, slot) in item.slotContent"
              :key="slot"
              #[slot]
            >
              <component :is="content.render" />
            </template>

            <component
              :is="demo.control.component"
              v-if="demo.control"
              v-bind="
                controlBindings(item, `${example.title}-${index}-control`)
              "
            />
            <template v-else>{{ item.children }}</template>
          </component>

          <template v-if="item.context?.text">{{ item.context.text }}</template>
        </span>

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

    <section
      v-for="part in demo?.parts ?? []"
      :key="part"
      class="page__api"
    >
      <h2 class="page__api-title">{{ part }}</h2>
      <ApiTable
        v-if="API[part]"
        :api="API[part]!"
      />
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
    overflow-wrap: anywhere;
  }

  .page__summary {
    max-width: 68ch;
    margin: 0;
    font-size: var(--fs-base);
    line-height: 1.6;
    color: var(--fg-2);
  }

  /* The controls are the playground's, not the component's: a sunken strip
     under the preview, set apart from the card by its ground. */
  .page__controls {
    background: var(--bg-deep);
    border-top: var(--bw-hair) solid var(--border);
    border-radius: 0 0 var(--card-radius) var(--card-radius);
  }

  .page__controls-toggle {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    width: 100%;
    padding: var(--space-3) var(--space-5);
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--fg-2);
    cursor: pointer;
    background: transparent;
    border: none;
    border-radius: inherit;
  }

  .page__controls-toggle:hover {
    color: var(--fg-1);
  }

  .page__controls-toggle:focus-visible {
    outline: none;
    box-shadow: var(--ring-in);
  }

  .page__controls-chevron {
    --icon-size: 14px;

    transition: transform var(--dur-base) var(--ease-out-soft);
  }

  .page__controls--open .page__controls-chevron {
    transform: rotate(90deg);
  }

  .page__controls-count {
    font-family: var(--font-mono);
    font-weight: 400;
    color: var(--fg-3);
  }

  .page__panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-2) var(--space-5) var(--space-5);
  }

  .page__slots {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-5);
    align-items: flex-start;
  }

  .page__slot {
    width: min(320px, 100%);
  }

  .page__slot-kind {
    margin-left: var(--space-1);
    font-family: var(--font-mono);
    font-weight: 400;
    color: var(--fg-3);
  }

  .page__slot-switch {
    align-self: flex-start;
    min-height: var(--inp-h-sm);
  }

  .page__playground {
    max-width: 100%;
  }

  .page__item {
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: flex-start;
    max-width: 100%;
    min-width: 0;
  }

  .page__frame-wrap {
    width: 100%;
    overflow-x: auto;
  }

  .page__frame {
    display: block;
    max-width: 100%;
    background: var(--bg);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-sm);
  }

  .page__context {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    max-width: 100%;
  }

  /* A block given a width by its example (a code block) fills it and no
     more, so a long line scrolls inside it on a phone. */
  .page__context > :only-child {
    flex: 1;
    min-width: 0;
  }

  .page__item--block {
    flex: 1 0 100%;
  }

  .page__item--block .page__context {
    display: flex;
    width: 100%;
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
