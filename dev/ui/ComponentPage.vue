<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import {
    CAccordion,
    CAccordionItem,
    CAnchor,
    CButton,
    CField,
    CInput,
    CPageHeader,
    CSwitch,
    CTag,
    CText,
    CTitle,
    ICON_NAMES,
    useDensity,
    useTheme,
  } from '../../src';
  import { API, defaultState, isDefault } from '../api';
  import { BASE } from '../base';
  import { translateApi, translateDemo, ui } from '../i18n';
  import { language } from '../i18n/language';
  import { displayName, slugOf } from '../names';
  import { DEMOS, MENU } from '../registry';
  import { buildSnippet, isUnbound, sourceCode } from '../snippet';
  import type { DemoItem } from '../types';
  import ApiTable from './ApiTable.vue';
  import DemoCard from './DemoCard.vue';
  import DevText from './DevText.vue';
  import IconStar from './IconStar.vue';
  import PropsPanel from './PropsPanel.vue';

  const props = defineProps<{ name: string }>();

  const demo = computed(() => {
    const found = DEMOS[props.name];

    return found && translateDemo(found);
  });
  const menuItem = computed(() =>
    MENU.flatMap((group) => group.items).find(
      (item) => item.name === props.name,
    ),
  );
  const toReview = computed(() => menuItem.value?.toReview ?? false);

  // The page's sections, for the list beside it.
  const sections = computed(() => {
    const page = demo.value;

    if (!page) {
      return [];
    }

    return [
      ...(page.playground !== false
        ? [{ id: 'playground', title: ui.value.playground }]
        : []),
      ...(page.frames ?? []).map((frame) => ({
        id: slugOf(frame.title),
        title: frame.title,
      })),
      ...page.examples.map((example) => ({
        id: slugOf(example.title),
        title: example.title,
      })),
      { id: 'api', title: 'API' },
      ...(page.parts ?? []).map((part) => ({
        id: slugOf(part),
        title: displayName(part),
      })),
    ];
  });
  const api = computed(() => {
    const found = API[props.name];

    return found && translateApi(props.name, found);
  });

  function initialState(name: string): Record<string, unknown> {
    return { ...defaultState(name), ...DEMOS[name]?.playgroundProps };
  }

  const state = ref<Record<string, unknown>>(initialState(props.name));

  // A prop that changes what the model holds (a range, several values)
  // turns the model into that shape, so the component and the code agree;
  // one that needs another beside it (`virtualScroll`, `maxHeight`) gets it.
  watch(
    state,
    (now) => {
      const added = demo.value?.playgroundPropsShape?.(now);
      const shaped = { ...now, ...added };
      const next = demo.value?.playgroundModelShape?.(shaped);

      if (added !== undefined || next !== undefined) {
        state.value =
          next === undefined ? shaped : { ...shaped, modelValue: next };
      }
    },
    { deep: true },
  );

  // A whole-screen component is played with in a frame like its first
  // example's; the props set here travel in the frame's address.
  const playgroundFrame = computed(() => demo.value?.frames?.[0]);

  const playgroundQuery = computed(() => {
    const changed = Object.fromEntries(
      Object.entries(state.value).filter(
        ([name, value]) =>
          value !== undefined &&
          value !== '' &&
          !isDefault(
            value,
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
    params.set('lang', language.value);

    // The playground's own index.html, wherever it is deployed: a host
    // without a fallback (GitHub Pages) answers a page's path with a 404.
    return `${BASE}?${params}`;
  }

  // Each frame is a whole copy of the playground: in development that is
  // hundreds of modules, and a page that asks for every frame at once runs
  // the browser out of connections, so some frames never mount. They load
  // one after another: the playground's first, then each frame once the one
  // above it has loaded.
  const framesReady = ref(0);

  function resetFrames(): void {
    framesReady.value = playgroundFrame.value ? 0 : 1;
  }

  watch([() => props.name, theme, density], resetFrames, { immediate: true });

  function onPlaygroundLoad(): void {
    framesReady.value = Math.max(framesReady.value, 1);
  }

  // An iframe with no address loads `about:blank` too: only a frame that was
  // given its address lets the next one go.
  function onFrameLoad(index: number): void {
    if (index < framesReady.value) {
      framesReady.value = Math.max(framesReady.value, index + 2);
    }
  }

  // A frame is the page at the card's width; full screen shows it at the
  // window's, as an app has it. A frame of a set width (a phone) has no
  // full screen: at the window's width it is no longer that. Where an element cannot go full screen (an
  // iPhone), the preview opens in a tab of its own.
  const playgroundIframe = ref<HTMLIFrameElement>();
  // By index, not a `ref` in the `v-for`: that array's order is not the
  // list's.
  const frameIframes: (HTMLIFrameElement | undefined)[] = [];

  function frameRef(index: number) {
    return (el: unknown): void => {
      frameIframes[index] = el instanceof HTMLIFrameElement ? el : undefined;
    };
  }

  function showFullScreen(frame: HTMLIFrameElement | undefined): void {
    if (!frame) {
      return;
    }

    if (document.fullscreenEnabled && frame.requestFullscreen) {
      void frame.requestFullscreen();
    } else if (frame.src) {
      window.open(frame.src, '_blank', 'noopener');
    }
  }

  // An icon prop is picked from the sprite, never typed from memory.
  const panelProps = computed(() =>
    (api.value?.props ?? []).map((prop) => {
      const options =
        demo.value?.propOptions?.[prop.name] ??
        (/\bIconName\b/.test(prop.type) ? ICON_NAMES : undefined);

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

  /** The props a component takes with `v-model`: it emits `update:<name>`. */
  function twoWayProps(name: string | undefined): string[] {
    return (name ? (API[name]?.events ?? []) : [])
      .map((event) => event.name.match(/^update:(\w+)$/)?.[1])
      .filter((prop): prop is string => prop !== undefined);
  }

  // Every `v-model` the component has (`modelValue`, `show`) writes back to
  // the playground's state, so the panel follows a modal closed with Esc.
  // One the component keeps itself while unbound (the theme picker sets the
  // page's theme) is left unbound until the panel gives it a value, as the
  // code then shows; one in `playgroundModels` is followed from the start.
  const playgroundBindings = computed(() => {
    const unbound = twoWayProps(props.name).filter((name) => {
      const prop = api.value?.props.find((each) => each.name === name);

      return (
        !!prop &&
        !demo.value?.playgroundModels?.includes(name) &&
        isUnbound(prop, state.value[name])
      );
    });
    const listeners = Object.fromEntries(
      twoWayProps(props.name)
        .filter((prop) => !unbound.includes(prop))
        .map((prop) => [
          `onUpdate:${prop}`,
          (value: unknown) => {
            state.value = { ...state.value, [prop]: value };
          },
        ]),
    );
    const bound = Object.fromEntries(
      Object.entries(state.value).filter(([name]) => !unbound.includes(name)),
    );

    return { ...bound, ...listeners };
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
      props: API[control.name]
        ? translateApi(control.name, API[control.name]!).props
        : [],
      state: {
        ...defaultState(control.name),
        ...control.props,
        ...item?.controlProps,
      },
      // The playground's control is typed into: its code binds the value.
      models: item ? [] : twoWayProps(control.name),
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
      shownModels: demo.value?.playgroundModels,
      props: api.value?.props ?? [],
      state: state.value,
      children:
        controlCode() ?? demo.value?.slotCode ?? playgroundChildren.value,
      slots: playgroundSlots.value,
      names: demo.value?.playgroundNames,
      script: demo.value?.playgroundScript,
      events: demo.value?.playgroundEvents,
      after: demo.value?.playgroundAfter,
      wrap: demo.value?.playgroundWrap,
      models: twoWayProps(props.name),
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
    <div class="page__body">
      <CPageHeader
        class="page__head"
        :title="displayName(demo.name)"
      >
        <template
          v-if="toReview"
          #status
        >
          <CTag
            :color="menuItem?.isNew ? 'error' : 'warning'"
            dot
            >{{ ui.toReview }}</CTag
          >
        </template>
        <template #description>
          <CText
            class="page__code-name"
            tag="div"
            size="sm"
            tone="muted"
            mono
            >{{ demo.name }}</CText
          >
          <CText
            class="page__summary"
            tag="p"
            size="lg"
          >
            <DevText :text="demo.summary" />
          </CText>
        </template>
      </CPageHeader>

      <DemoCard
        v-if="demo.playground !== false"
        id="playground"
        tabindex="-1"
        :title="ui.playground"
        :code="snippet"
        open-code
      >
        <template
          v-if="playgroundFrame && !playgroundFrame.width"
          #extra
        >
          <CButton
            variant="outline"
            size="xs"
            icon="maximize"
            @click="showFullScreen(playgroundIframe)"
          >
            Full screen
          </CButton>
        </template>

        <div
          v-if="playgroundFrame"
          class="page__frame-wrap"
        >
          <iframe
            ref="playgroundIframe"
            class="page__frame"
            :title="ui.playground"
            :src="frameSrc(playgroundQuery)"
            @load="onPlaygroundLoad"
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
            <CAccordion
              class="page__controls-accordion"
              :model-value="showControls ? ['props'] : []"
              @update:model-value="toggleControls"
            >
              <CAccordionItem
                name="props"
                :title="ui.props"
                :extra="String(panelProps.length)"
              >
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
                        default
                        <span class="page__slot-kind">{{ ui.slot }}</span>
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
                        icon <span class="page__slot-kind">{{ ui.slot }}</span>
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
                    :multiline="demo.playgroundMultiline"
                  />
                </div>
              </CAccordionItem>
            </CAccordion>
          </div>
        </template>
      </DemoCard>

      <DemoCard
        v-for="(frame, index) in demo.frames ?? []"
        :id="slugOf(frame.title)"
        :key="frame.title"
        tabindex="-1"
        :title="frame.title"
        :description="frame.description"
        :code="frame.code ? sourceCode(frame.code) : undefined"
      >
        <template
          v-if="!frame.width"
          #extra
        >
          <CButton
            variant="outline"
            size="xs"
            icon="maximize"
            @click="showFullScreen(frameIframes[index])"
          >
            Full screen
          </CButton>
        </template>

        <div class="page__frame-wrap">
          <iframe
            :key="`${theme}-${density}`"
            :ref="frameRef(index)"
            class="page__frame"
            :title="frame.title"
            :src="index < framesReady ? frameSrc(frame.query) : undefined"
            :style="{
              width: frame.width ? `${frame.width}px` : '100%',
              height: `${frame.height}px`,
            }"
            @load="onFrameLoad(index)"
          ></iframe>
        </div>
      </DemoCard>

      <DemoCard
        v-for="example in demo.examples"
        :id="slugOf(example.title)"
        :key="example.title"
        tabindex="-1"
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
          :class="{ 'page__item--block': item.block || item.props?.block }"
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

            <template v-if="item.context?.text">{{
              item.context.text
            }}</template>
          </span>

          <CText
            v-if="item.label"
            class="page__item-label"
            eyebrow
            ><DevText :text="item.label"
          /></CText>
        </div>
      </DemoCard>

      <section class="page__api">
        <CTitle
          id="api"
          class="page__api-title"
          tabindex="-1"
        >
          API
        </CTitle>
        <ApiTable :api="api" />
      </section>

      <section
        v-for="part in demo?.parts ?? []"
        :key="part"
        class="page__api"
      >
        <CTitle
          :id="slugOf(part)"
          class="page__api-title"
          tabindex="-1"
        >
          {{ displayName(part) }}
          <CText
            class="page__code-name"
            size="sm"
            tone="muted"
            mono
            >{{ part }}</CText
          >
        </CTitle>
        <ApiTable
          v-if="API[part]"
          :api="translateApi(part, API[part]!)"
        />
      </section>
    </div>

    <aside class="page__aside">
      <CAnchor
        :items="sections"
        :offset="24"
      />
    </aside>
  </article>
</template>

<style scoped>
  /* The page and, beside it, the list of its sections. */
  .page {
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--page-aside-w);
    gap: var(--space-8);
    align-items: start;
  }

  .page__body {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    min-width: 0;
  }

  .page__body :is([id]) {
    scroll-margin-top: var(--space-6);
  }

  /* A section the anchor moved the focus to takes no ring; a control with
     an id keeps its own. */
  .page__body [id][tabindex='-1'] {
    outline: none;
  }

  .page__aside {
    position: sticky;
    top: var(--space-6);
    max-height: calc(100vh - var(--space-8));
    overflow-y: auto;
  }

  .page__body .page__code-name {
    display: block;
    margin: 0 0 var(--space-2);
    font-weight: 400;
  }

  .page__body .page__api-title .page__code-name {
    display: inline;
    margin-left: var(--space-2);
  }

  /* On a phone the header stays: a section lands under it. */
  @media (max-width: 767px) {
    .page__body :is([id]) {
      scroll-margin-top: calc(var(--header-h) + var(--space-4));
    }
  }

  @media (max-width: 1100px) {
    .page {
      grid-template-columns: minmax(0, 1fr);
    }

    .page__aside {
      display: none;
    }
  }

  /* The summary is a paragraph to read: CText lg. */
  .page__summary {
    --text-fg: var(--fg-2);

    max-width: none;
    line-height: 1.6;
  }

  /* The controls are the playground's, not the component's: under the
     preview on the card's own ground, set apart by a hairline only. */
  .page__controls {
    border-top: var(--bw-hair) solid var(--border);
    border-radius: 0 0 var(--card-radius) var(--card-radius);
  }

  /* The card's foot: no frame of its own, the panel as wide as the card. */
  .page__controls-accordion {
    --accordion-frame: none;
    --accordion-bg: transparent;
    --accordion-radius: 0;
  }

  .page__controls-accordion :deep(.c-accordion-item__body) {
    padding: 0;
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

  /* What does not fit the box (a row kept on one line) is cut at its edge
     instead of widening the page. The box reaches into the preview's
     padding (DemoCard's `--space-5`), so a focus ring or a badge on the
     edge is not cut, and its content stays where it was. `clip`, not
     `hidden`: no scroller, so nothing sticky inside changes. */
  .page__playground {
    box-sizing: content-box;
    max-width: 100%;
    padding: var(--space-5);
    margin: calc(-1 * var(--space-5));
    overflow-x: clip;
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

  /* The frame's border is inside its width: at 100% it never overflows. */
  .page__frame {
    box-sizing: border-box;
    display: block;
    max-width: 100%;
    background: var(--bg);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-sm);
  }

  /* Full screen, the page is the whole window: no card edge around it. */
  .page__frame:fullscreen {
    border: 0;
    border-radius: 0;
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

  .page__body .page__api-title {
    margin: 0 0 var(--space-4);
  }
</style>
