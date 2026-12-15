import { computed } from 'vue';
import { language } from './language';
import type { ComponentApi } from '../api';
import type { ComponentDemo } from '../types';
import { uiEn, type UiText } from './ui';

const codeOf = (path: string) => path.replace(/^.*\/([^/]+)\/[^/]+$/, '$1');

const uiFiles = import.meta.glob<UiText>('./*/ui.ts', {
  eager: true,
  import: 'default',
});
const UI: Record<string, UiText> = Object.fromEntries(
  Object.entries(uiFiles).map(([path, text]) => [codeOf(path), text]),
);

/** The playground's own words in the language picked in its header. */
export const ui = computed<UiText>(() => UI[language.value] ?? uiEn);

/**
 * A component page's words in another language, by the component's name:
 * its summary, and each example's and frame's title and description by
 * the English title.
 */
export interface DemoTexts {
  summary?: string;
  examples?: Record<string, { title?: string; description?: string }>;
}

const demoFiles = import.meta.glob<Record<string, DemoTexts>>(
  './*/demos.json',
  { eager: true, import: 'default' },
);
const DEMO_TEXTS: Record<
  string,
  Record<string, DemoTexts>
> = Object.fromEntries(
  Object.entries(demoFiles).map(([path, texts]) => [codeOf(path), texts]),
);

/** A demo with its words in the language picked, English where none. */
export function translateDemo<T extends ComponentDemo>(demo: T): T {
  const texts = DEMO_TEXTS[language.value]?.[demo.name];

  if (!texts) {
    return demo;
  }

  const each = <E extends { title: string; description?: string }>(
    item: E,
  ): E => {
    const own = texts.examples?.[item.title];

    return own
      ? {
          ...item,
          title: own.title ?? item.title,
          description: own.description ?? item.description,
        }
      : item;
  };

  return {
    ...demo,
    summary: texts.summary ?? demo.summary,
    examples: demo.examples.map(each),
    ...(demo.frames ? { frames: demo.frames.map(each) } : {}),
  };
}

/**
 * A component's API words in another language: where its native attributes
 * go, and each prop's, event's and slot's description by its name. The
 * library types (`TableColumn`) are shared, under `types`.
 */
export interface ApiTexts {
  native?: string;
  props?: Record<string, string>;
  events?: Record<string, string>;
  slots?: Record<string, string>;
}

export interface ApiFile {
  components?: Record<string, ApiTexts>;
  types?: Record<
    string,
    { description?: string; fields?: Record<string, string> }
  >;
}

const apiFiles = import.meta.glob<ApiFile>('./*/api.json', {
  eager: true,
  import: 'default',
});
const API_TEXTS: Record<string, ApiFile> = Object.fromEntries(
  Object.entries(apiFiles).map(([path, texts]) => [codeOf(path), texts]),
);

/** A component's API with its words in the language picked. */
export function translateApi(name: string, api: ComponentApi): ComponentApi {
  const file = API_TEXTS[language.value];

  if (!file) {
    return api;
  }

  const own = file.components?.[name] ?? {};
  const describe = <M extends { name: string; description: string }>(
    items: M[],
    texts: Record<string, string> | undefined,
  ): M[] =>
    items.map((item) => ({
      ...item,
      description: texts?.[item.name] ?? item.description,
    }));

  return {
    ...api,
    native: own.native ?? api.native,
    props: describe(api.props, own.props),
    events: describe(api.events, own.events),
    slots: describe(api.slots, own.slots),
    types: api.types.map((type) => {
      const texts = file.types?.[type.name];

      return {
        ...type,
        description: texts?.description ?? type.description,
        fields: type.fields && describe(type.fields, texts?.fields),
      };
    }),
  };
}
