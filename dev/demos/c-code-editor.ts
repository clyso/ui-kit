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
    'Code to edit: a config in YAML, a policy in JSON. Bind it with `v-model`; `language` colours it (`yaml` by default). Tab and Shift+Tab indent and outdent the lines, Enter keeps the indent, Esc then Tab leaves the field. Its label, hint and error come from the `CField` around it, and a `CForm`’s rules check it.',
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
      title: 'Edit a config',
      description:
        'Tab indents the selected lines by `tabSize` spaces (two, for YAML) and Shift+Tab outdents them; a Tab at a caret adds spaces to the next stop. Enter starts the new line at the indent of the last one. Undo takes the indents back as it takes back typing. Tab stays in the field: Esc, then Tab, leaves it. The two keys show at its corner while it has the focus, in room kept under the code, and a screen reader is told.',
      alignTop: true,
      items: [
        {
          props: { modelValue: POOL, ariaLabel: 'Pool spec' },
          context: { style: WIDE },
        },
      ],
    },
    {
      title: 'In a form, checked by its rules',
      description:
        'Inside a `CField` the field’s label names the editor and its hint and error are read with it; inside a `CForm` the rules of the field’s `name` check the code. The kit ships no YAML parser: a `validator` of the app checks the text and names the line it found. Change `Allow` to `Permit`, or paste in a line indented with a tab character, and leave the field.',
      items: [],
      live: { component: CodeEditorPolicy, source: codeEditorPolicySource },
    },
    {
      title: 'JSON and other languages',
      description:
        '`language="json"` for a policy or a lifecycle rule, with `tabSize` at four where the JSON is written so. `language="ini"` for a `ceph.conf` section; a few lines need no numbers: `:show-line-numbers="false"`.',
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
        '`language="makefile"` indents with tab characters, as make requires: Tab adds one, Shift+Tab takes one away and Enter keeps the indent in tabs. `indentWithTabs` does it for any language, and `false` keeps a makefile in spaces. A tab character is drawn `tabSize` columns wide, four here.',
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
        'A line longer than the editor scrolls sideways, and the line numbers stay in view. With `wrap` it breaks at the edge instead; its number stands at its first row. On a phone, try both.',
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
        'The editor is `rows` lines high at the least and grows with its code up to `maxRows`, then scrolls inside. Empty, it shows its `placeholder`, an example of what goes in.',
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
        '`invalid` marks an editor outside a field; inside one, the field’s `error` does it. `readonly` can be focused, scrolled, selected and copied, and Tab moves on. `disabled` takes no focus and drops the colours.',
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
