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
    'A diff view compares two versions of a text and shows, line by line, what was removed and what was added. Use it to let the user review a change before it is applied, for example to a configuration, a policy or a manifest. Pass the old text in `before` and the new text in `after`. Removed lines are marked with −, added lines with +, and long runs of unchanged lines are folded. `language` colours the code.',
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
      title: 'Folded unchanged lines',
      description:
        'By default, three unchanged lines stay visible on each side of a change. A longer run of unchanged lines is folded into one row; click it to show the lines. `context` sets how many unchanged lines stay visible, and `Infinity` shows every line.',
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
        'A long line scrolls sideways, and the line numbers stay in view. With `wrap`, a long line breaks onto the next line instead.',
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
        'When `before` and `after` are the same, the view shows the `emptyText` message instead of the lines.',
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
      title: 'Only the changes, or the whole file',
      description:
        '`context` sets how many unchanged lines stay visible around each change. `0` shows only the changed lines, and `Infinity` shows the whole file with nothing folded. Without a `title`, the strip above the lines shows only the language and the number of changes.',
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
        'When the texts differ only in their line endings (CRLF or LF) or in a newline at the end, the view shows the `breaksText` message instead of the lines. Use this message to say what changed.',
      items: [],
      live: { component: DiffLineBreaks, source: diffLineBreaksSource },
    },
  ],
};
