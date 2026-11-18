import { CDiffView } from '../../src';
import {
  BUCKET_POLICY_AFTER,
  BUCKET_POLICY_BEFORE,
  CEPH_AFTER,
  CEPH_BEFORE,
  POLICY_AFTER,
  POLICY_BEFORE,
} from './diff-data';
import type { ComponentDemo } from '../types';

const WIDE = { style: 'width: 640px' };

export const cDiffViewDemo: ComponentDemo = {
  name: 'CDiffView',
  summary:
    'What an edit changes, line by line, before it is applied: a config, a policy, a manifest. Removed lines tinted with a −, added ones with a +, so the change never rests on colour alone; long unchanged stretches fold away. Give it the text `before` and `after`; it works out the lines (as git does) and colours them by `language`.',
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
        'A long line scrolls sideways, the tint running under all of it while the numbers and the + or − stay in view; `wrap` breaks it instead.',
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
        'The same text twice shows `emptyText`. The strip’s words come from `changesLabel` and `foldLabel`, in the app’s language.',
      alignTop: true,
      items: [
        {
          props: {
            before: POLICY_AFTER,
            after: POLICY_AFTER,
            language: 'yaml',
            title: 'replication-policy.yaml',
            emptyText: 'Keine Änderungen',
          },
          context: WIDE,
        },
      ],
    },
  ],
};
