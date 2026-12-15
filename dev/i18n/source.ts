import { API } from '../api';
import { DEMOS } from '../registry';
import type { ApiFile, DemoTexts } from './index';

/**
 * The words of every component page in English, in the shape a
 * translation in `dev/i18n/<code>/demos.json` takes.
 */
export function demoSource(): Record<string, DemoTexts> {
  return Object.fromEntries(
    Object.values(DEMOS).map((demo) => [
      demo.name,
      {
        summary: demo.summary,
        examples: Object.fromEntries(
          [...demo.examples, ...(demo.frames ?? [])].map((item) => [
            item.title,
            {
              title: item.title,
              ...(item.description ? { description: item.description } : {}),
            },
          ]),
        ),
      },
    ]),
  );
}

/**
 * The API tables' words in English, in the shape a translation in
 * `dev/i18n/<code>/api.json` takes.
 */
export function apiSource(): ApiFile {
  const describe = (items: { name: string; description: string }[]) =>
    Object.fromEntries(
      items
        .filter((item) => item.description)
        .map((item) => [item.name, item.description]),
    );
  const types: NonNullable<ApiFile['types']> = {};

  for (const api of Object.values(API)) {
    for (const type of api.types) {
      types[type.name] ??= {
        ...(type.description ? { description: type.description } : {}),
        ...(type.fields ? { fields: describe(type.fields) } : {}),
      };
    }
  }

  return {
    components: Object.fromEntries(
      Object.entries(API).map(([name, api]) => [
        name,
        {
          ...(api.native ? { native: api.native } : {}),
          props: describe(api.props),
          events: describe(api.events),
          slots: describe(api.slots),
        },
      ]),
    ),
    types,
  };
}
