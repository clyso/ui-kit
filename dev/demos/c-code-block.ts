import { CCodeBlock, CODE_LANGUAGES } from '../../src';
import CodeBlockCopyToast from './live/CodeBlockCopyToast.vue';
import codeBlockCopyToastSource from './live/CodeBlockCopyToast.vue?raw';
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

const GATEWAY = `[client.rgw.fra-01]
rgw_frontends = beast port=8080
rgw_zone = frankfurt
rgw_zonegroup = eu
; keep the usage log for billing
rgw_enable_usage_log = true`;

const RESPONSE = `{
  "bucket": "photos",
  "owner": "anna.berg",
  "num_objects": 1204331,
  "size_actual": 412316860416,
  "placement_rule": "default-placement"
}`;

const CLIENT = `import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const s3 = new S3Client({
  endpoint: 'https://rgw.frankfurt.example.io',
  region: 'eu-central-1',
  forcePathStyle: true,
});

export async function upload(key: string, body: Blob): Promise<string> {
  const result = await s3.send(
    new PutObjectCommand({ Bucket: 'photos', Key: key, Body: body }),
  );

  return result.ETag ?? '';
}`;

const EMBED = `<iframe
  src="https://console.example.io/embed/buckets/photos/usage"
  title="Photos: storage used"
  width="640"
  height="360"
  loading="lazy"
></iframe>`;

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
    'Code to read or to copy: a command to run, a config, a key. Pass it as `code`; `language` colours it (`text`, the default, leaves it plain), `title` names it, and a copy button comes with it.',
  component: CCodeBlock,
  playgroundStyle: 'width: min(560px, 100%)',
  propOptions: { language: CODE_LANGUAGES },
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
        '`json`, `yaml` and `ini` for configuration; without a title the copy button floats in the corner, beside the code. Give the block the width of its longest line plus the button, or the whole row.',
      alignTop: true,
      items: [
        { props: { code: CONFIG, language: 'json' }, block: true },
        { props: { code: LIFECYCLE, language: 'yaml' }, block: true },
        { props: { code: GATEWAY, language: 'ini' }, block: true },
      ],
    },
    {
      title: 'Code to read, not to run',
      description:
        '`:copyable="false"` drops the copy button for code that is only shown: an API response, an excerpt of a log.',
      alignTop: true,
      items: [
        {
          props: {
            code: RESPONSE,
            language: 'json',
            title: 'GET /admin/bucket?bucket=photos',
            copyable: false,
          },
          block: true,
        },
      ],
    },
    {
      title: 'TypeScript and HTML',
      description:
        '`language="typescript"` for a script, `language="html"` for markup to paste into a page. `title` names the file.',
      alignTop: true,
      items: [
        {
          props: { code: CLIENT, language: 'typescript', title: 'upload.ts' },
          block: true,
        },
        {
          props: { code: EMBED, language: 'html', title: 'Usage chart embed' },
          block: true,
        },
      ],
    },
    {
      title: 'React to a copy',
      description:
        '`@copy` fires once the code is on the clipboard, with the code: show a toast through `useToast`, or log the action.',
      items: [],
      live: { component: CodeBlockCopyToast, source: codeBlockCopyToastSource },
    },
    {
      title: 'Markup, and a key that wraps',
      description:
        '`vue` colours a template, its bindings (`:prop`, `@event`) as TypeScript. `wrap` breaks a long line instead of scrolling it; `plain` for a block inside a card or an alert.',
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
