import { CCodeEditor, CODE_LANGUAGES } from '../../src';
import CodeEditorPolicy from './live/CodeEditorPolicy.vue';
import codeEditorPolicySource from './live/CodeEditorPolicy.vue?raw';
import type { ComponentDemo } from '../types';

// A field's width: the editor fills it, whatever its code.
const WIDE = 'width: 560px; max-width: 100%';
const NARROW = 'width: 360px; max-width: 100%';

const POOL = `# Replicated pool for the VM images
pool: rbd-fast
application: rbd
type: replicated
size: 3
min_size: 2
crush_rule: ssd-hosts
pg_autoscale_mode: on
target_size_ratio: 0.2
quota:
  max_bytes: 20Ti
  max_objects: 0
compression:
  mode: aggressive
  algorithm: zstd`;

// Recipe lines start with a tab character: make takes no spaces there.
const MAKEFILE = [
  'CLUSTER ?= fra-01',
  'IMAGE := quay.io/ceph/ceph:v19',
  '',
  '.PHONY: deploy status',
  '',
  'deploy:',
  '\tcephadm bootstrap --mon-ip $(MON_IP) --image $(IMAGE)',
  '\tceph orch apply osd --all-available-devices',
  '',
  'status:',
  '\tceph -s',
  '\tceph osd df tree',
].join('\n');

const LIFECYCLE = `{
    "Rules": [
        {
            "ID": "expire-old-versions",
            "Status": "Enabled",
            "Filter": { "Prefix": "logs/" },
            "NoncurrentVersionExpiration": { "NoncurrentDays": 30 }
        }
    ]
}`;

const OVERRIDE = `[client.rgw.fra-01]
rgw_frontends = beast port=8080
rgw_enable_usage_log = true`;

const STORE = `apiVersion: ceph.rook.io/v1
kind: CephObjectStore
metadata:
  name: s3-frankfurt
  namespace: rook-ceph
  annotations:
    console.example.io/description: Object storage for the Frankfurt site, replicated three ways across racks a, b and c
spec:
  metadataPool:
    failureDomain: host
    replicated:
      size: 3
  dataPool:
    failureDomain: host
    erasureCoded:
      dataChunks: 4
      codingChunks: 2
  preservePoolsOnDelete: true
  gateway:
    port: 80
    securePort: 443
    instances: 2`;

// Thirty OSD hosts, a spec each: a file long enough to scroll.
const HOSTS = Array.from({ length: 30 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0');
  const rack = 'abc'[index % 3];

  return `service_type: host
hostname: osd-fra-${number}
addr: 10.0.1.${index + 11}
labels:
  - osd
  - rack-${rack}`;
}).join('\n---\n');

export const cCodeEditorDemo: ComponentDemo = {
  name: 'CCodeEditor',
  summary:
    'A code editor is a text field for editing code, such as a YAML configuration or a JSON policy. It shows line numbers and colours the code. Use it when the user writes or changes code; to only show code, use `CCodeBlock`. Bind the text with `v-model` and set `language` to colour it (`yaml` by default). Tab and Shift+Tab indent and outdent lines, Enter keeps the indent of the previous line, and Esc followed by Tab moves the focus out of the editor. Put it inside a `CField` to give it a label, a hint and an error, and inside a `CForm` to check it with the form’s rules.',
  component: CCodeEditor,
  playgroundStyle: 'width: min(560px, 100%)',
  propOptions: { language: CODE_LANGUAGES },
  playgroundProps: {
    modelValue: POOL,
    ariaLabel: 'Pool spec',
  },
  playgroundNames: { modelValue: 'spec' },
  playgroundMultiline: ['modelValue', 'placeholder'],
  examples: [
    {
      title: 'Editing a configuration',
      description:
        'Tab indents the selected lines by `tabSize` spaces (2 for YAML), and Shift+Tab outdents them. With nothing selected, Tab adds spaces up to the next indent step. Enter starts the new line with the same indent as the line before. Undo reverts indent changes just like typing. Because Tab indents, it does not move the focus out of the editor: press Esc, then Tab. While the editor has the focus, a hint with these two keys shows in its corner, below the code, and screen readers announce it too.',
      alignTop: true,
      items: [
        {
          props: { modelValue: POOL, ariaLabel: 'Pool spec' },
          context: { style: WIDE },
        },
      ],
    },
    {
      title: 'In a form with validation',
      description:
        'Inside a `CField`, the field’s label names the editor, and screen readers read the field’s hint and error together with it. Inside a `CForm`, the rules for the field’s `name` check the code. The kit does not include a YAML parser, so the app supplies a `validator` that checks the text and names the line with the problem. To see it, change `Allow` to `Permit`, or paste a line indented with a tab character, then leave the field.',
      items: [],
      live: { component: CodeEditorPolicy, source: codeEditorPolicySource },
    },
    {
      title: 'JSON and other languages',
      description:
        'Use `language="json"` for a policy or a lifecycle rule, and set `tabSize` to 4 if your JSON uses four-space indents. Use `language="ini"` for a section of `ceph.conf`. For just a few lines, hide the line numbers with `:show-line-numbers="false"`.',
      alignTop: true,
      items: [
        {
          props: {
            modelValue: LIFECYCLE,
            language: 'json',
            tabSize: 4,
            ariaLabel: 'Lifecycle rules',
          },
          context: { style: WIDE },
        },
        {
          props: {
            modelValue: OVERRIDE,
            language: 'ini',
            showLineNumbers: false,
            rows: 3,
            ariaLabel: 'Gateway settings',
          },
          context: { style: WIDE },
        },
      ],
    },
    {
      title: 'Tab characters',
      description:
        'With `language="makefile"`, the editor indents with tab characters, because make requires them. Tab adds one tab character, Shift+Tab removes one, and Enter keeps the indent in tabs. `indentWithTabs` turns this on for any language, and `:indent-with-tabs="false"` makes a makefile use spaces. A tab character is drawn `tabSize` columns wide (4 in this example).',
      items: [
        {
          props: {
            modelValue: MAKEFILE,
            language: 'makefile',
            tabSize: 4,
            ariaLabel: 'Makefile',
          },
          context: { style: WIDE },
        },
      ],
    },
    {
      title: 'Long lines',
      description:
        'A line longer than the editor scrolls sideways, and the line numbers stay in view. With `wrap`, a long line breaks at the edge instead, and its number is shown next to its first row. Try both on a phone.',
      alignTop: true,
      items: [
        {
          props: { modelValue: STORE, ariaLabel: 'Object store manifest' },
          context: { style: NARROW },
        },
        {
          props: {
            modelValue: STORE,
            wrap: true,
            ariaLabel: 'Object store manifest',
          },
          context: { style: NARROW },
        },
      ],
    },
    {
      title: 'Height',
      description:
        'The editor is at least `rows` lines high. It grows with its code up to `maxRows` lines, then scrolls inside. When it is empty, it shows its `placeholder`: an example of the code that goes in.',
      alignTop: true,
      items: [
        {
          props: {
            modelValue: HOSTS,
            rows: 4,
            maxRows: 12,
            ariaLabel: 'Host specs',
          },
          label: `${HOSTS.split('\n').length} lines, maxRows=12`,
          context: { style: WIDE },
        },
        {
          props: {
            rows: 4,
            placeholder: 'service_type: rgw\nservice_id: frankfurt',
            ariaLabel: 'Service spec',
          },
          label: 'empty, rows=4',
          context: { style: WIDE },
        },
      ],
    },
    {
      title: 'States',
      description:
        '`invalid` shows an error frame on an editor outside a `CField`; inside a field, the field’s `error` does this. A `readonly` editor can be focused, scrolled, selected and copied, but not changed, and Tab moves the focus on. A `disabled` editor cannot be focused and shows its code without colours.',
      alignTop: true,
      items: [
        {
          props: {
            modelValue: OVERRIDE,
            language: 'ini',
            invalid: true,
            rows: 3,
            ariaLabel: 'Gateway settings',
          },
          label: 'invalid',
          context: { style: NARROW },
        },
        {
          props: {
            modelValue: OVERRIDE,
            language: 'ini',
            readonly: true,
            rows: 3,
            ariaLabel: 'Gateway settings',
          },
          label: 'readonly',
          context: { style: NARROW },
        },
        {
          props: {
            modelValue: OVERRIDE,
            language: 'ini',
            disabled: true,
            rows: 3,
            ariaLabel: 'Gateway settings',
          },
          label: 'disabled',
          context: { style: NARROW },
        },
      ],
    },
  ],
};
