import { CDiffView } from '../../src';
import {
  BUCKET_POLICY_AFTER,
  BUCKET_POLICY_BEFORE,
  CEPH_AFTER,
  CEPH_BEFORE,
  POLICY_AFTER,
  POLICY_BEFORE,
} from './diff-data';
import DiffLineBreaks from './live/DiffLineBreaks.vue';
import diffLineBreaksSource from './live/DiffLineBreaks.vue?raw';
import type { ComponentDemo } from '../types';

const WIDE = { style: 'width: 640px' };

export const cDiffViewDemo: ComponentDemo = {
  name: 'CDiffView',
  summary:
    'What an edit changes, line by line, before it is applied: a config, a policy, a manifest. Give it the text `before` and `after`: removed lines get a −, added ones a +, and long unchanged stretches fold away. `language` colours the code.',
  component: CDiffView,
  playgroundStyle: 'width: min(640px, 100%)',
  playgroundProps: {
    before: POLICY_BEFORE,
    after: POLICY_AFTER,
    language: 'yaml',
    title: 'replication-policy.yaml',
  },
  playgroundNames: { before: 'applied', after: 'edited' },
  examples: [
    {
      title: 'Folded context',
      description:
        'Three unchanged lines stay on each side of a change; a longer stretch folds into a row that opens it. `context` sets how many, `Infinity` shows every line.',
      alignTop: true,
      items: [
        {
          props: {
            before: CEPH_BEFORE,
            after: CEPH_AFTER,
            language: 'ini',
            title: '/etc/ceph/ceph.conf',
          },
          context: WIDE,
        },
      ],
    },
    {
      title: 'Long lines',
      description:
        'A long line scrolls sideways, the line numbers staying in view; `wrap` breaks it instead.',
      alignTop: true,
      items: [
        {
          props: {
            before: BUCKET_POLICY_BEFORE,
            after: BUCKET_POLICY_AFTER,
            language: 'json',
            title: 'backups-vienna · bucket policy',
            context: 1,
          },
          context: WIDE,
        },
        {
          props: {
            before: BUCKET_POLICY_BEFORE,
            after: BUCKET_POLICY_AFTER,
            language: 'json',
            title: 'backups-vienna · bucket policy',
            context: 1,
            wrap: true,
          },
          context: WIDE,
        },
      ],
    },
    {
      title: 'Nothing changed',
      description:
        'When `before` and `after` are the same, `emptyText` stands in place of the lines.',
      alignTop: true,
      items: [
        {
          props: {
            before: POLICY_AFTER,
            after: POLICY_AFTER,
            language: 'yaml',
            title: 'replication-policy.yaml',
            emptyText: 'No changes to apply',
          },
          context: WIDE,
        },
      ],
    },
    {
      title: 'Context',
      description:
        '`context` sets how many unchanged lines stay around each change: `0` shows only the changed lines, `Infinity` the whole file with no folds. Leave out `title` and the strip shows only the language and the count of changes.',
      alignTop: true,
      items: [
        {
          props: {
            before: CEPH_BEFORE,
            after: CEPH_AFTER,
            language: 'ini',
            context: 0,
          },
          context: WIDE,
        },
        {
          props: {
            before: CEPH_BEFORE,
            after: CEPH_AFTER,
            language: 'ini',
            title: '/etc/ceph/ceph.conf',
            context: Infinity,
          },
          context: WIDE,
        },
      ],
    },
    {
      title: 'Only the line breaks differ',
      description:
        'Texts that differ only in line endings (CRLF or LF) or a newline at the end show `breaksText` in place of the lines. Say there what changed.',
      items: [],
      live: { component: DiffLineBreaks, source: diffLineBreaksSource },
    },
  ],
};
