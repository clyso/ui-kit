import { CCodeBlock } from '../../src';
import type { ComponentDemo } from '../types';

const INSTALL = `curl -fsSL https://get.example.com/agent | sudo sh -s -- \\
  --cluster production \\
  --key 7b4e2f9a3c1d4e88`;

const CONFIG = `{
  "bucket": "photos",
  "replicate_to": "backup",
  "versions": true,
  "max_age_days": 30
}`;

const LIFECYCLE = `rules:
  - name: Expire old versions
    prefix: photos/
    expire_after_days: 30   # keeps a month of history
    enabled: true`;

const COMPONENT = `<CButton
  variant="primary"
  :loading="saving"
  @click="save()"
>
  Save changes
</CButton>`;

const KEY =
  'AKIA6ODU5DHT7EXAMPLE:wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEYwJalrXUtnFEMI';

export const cCodeBlockDemo: ComponentDemo = {
  name: 'CCodeBlock',
  summary:
    'Code to read or to copy: a command to run, a config, a key. The code ground with the accent rail on the left, the brand’s cue, and a copy button. Coloured by `language`; the palette is the design system’s, in every theme.',
  component: CCodeBlock,
  playgroundStyle: 'width: min(560px, 100%)',
  playgroundProps: {
    code: INSTALL,
    language: 'shell',
    title: 'Install the agent',
  },
  examples: [
    {
      title: 'A command to run',
      description:
        '`title` names it in a strip with the copy button at its end. `language="shell"` colours the strings and the flags.',
      alignTop: true,
      items: [
        {
          props: {
            code: INSTALL,
            language: 'shell',
            title: 'Install the agent',
          },
          context: { style: 'width: min(560px, 100%)' },
        },
      ],
    },
    {
      title: 'Config',
      description:
        '`json`, `yaml` and `ini` for configuration; without a title the copy button floats in the corner.',
      alignTop: true,
      items: [
        {
          props: { code: CONFIG, language: 'json' },
          context: { style: 'width: min(420px, 100%)' },
        },
        {
          props: { code: LIFECYCLE, language: 'yaml' },
          context: { style: 'width: min(420px, 100%)' },
        },
      ],
    },
    {
      title: 'Markup, and a key that wraps',
      description:
        '`vue` reads bindings (`:prop`, `@event`) as TypeScript, as an editor does. `wrap` breaks a long line instead of scrolling it; `plain` drops the rail inside a card or an alert that has its own.',
      alignTop: true,
      items: [
        {
          props: { code: COMPONENT, language: 'vue' },
          context: { style: 'width: min(420px, 100%)' },
        },
        {
          props: { code: KEY, title: 'Access key', wrap: true, plain: true },
          context: { style: 'width: min(420px, 100%)' },
        },
      ],
    },
  ],
};
