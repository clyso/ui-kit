import { CEmbedCard } from '../../src';
import { CLUSTER_METRICS, DEGRADED_METRICS, INCIDENT } from './patterns-data';
import type { ComponentDemo } from '../types';

const WIDE = { style: 'width: 560px' };

export const cEmbedCardDemo: ComponentDemo = {
  name: 'CEmbedCard',
  summary:
    'A tile that survives a screenshot: pasted into a postmortem or a chat thread, it still says which cluster, in what state, by which command and when. Five parts, none optional: the full resource path, the state with the rate behind it, four numbers with their qualifiers, the command that made the view, and a UTC capture stamp.',
  component: CEmbedCard,
  playgroundStyle: 'width: min(560px, 100%)',
  playgroundProps: {
    kind: 'Cluster · Corda',
    identity: 'frankfurt · ceph-prod-07',
    meta: 'v 18.2.4 · 36 OSD · 5 MON · 6 RGW',
    state: {
      label: 'Healthy',
      type: 'success',
      detail: '2.1k ops/s · 24 ms p50',
    },
    metrics: CLUSTER_METRICS,
    command: 'chorusctl cluster status frankfurt/ceph-prod-07',
    capturedAt: '2026-11-19 09:42:14 UTC',
    capturedBy: 'auto · scheduled',
  },
  playgroundNames: { metrics: 'metrics', state: 'state' },
  examples: [
    {
      title: 'Degraded, and an incident',
      description:
        'A `warning` or `error` state colours the border too; an incident shows its `timeline` in place of the numbers.',
      alignTop: true,
      items: [
        {
          props: {
            kind: 'Cluster · Corda',
            identity: 'stockholm · ceph-prod-12',
            meta: 'v 18.2.4 · 24 OSD · 3 MON · 4 RGW',
            state: {
              label: 'Degraded',
              type: 'warning',
              detail: '1.4k ops/s · 96 ms p50',
            },
            metrics: DEGRADED_METRICS,
            command:
              'chorusctl cluster status stockholm/ceph-prod-12 --since=10m',
            capturedAt: '2026-11-19 09:51:33 UTC',
            capturedBy: 'capture · on-call',
          },
          context: WIDE,
        },
        {
          props: {
            kind: 'Incident · INC-2026-0892',
            identity: 'vienna · ceph-prod-03',
            meta: 'SEV-2 · MON quorum lost',
            state: {
              label: 'Critical',
              type: 'error',
              detail: 'writes paused · reads ok',
            },
            timeline: INCIDENT,
            command: 'chorusctl incident show INC-2026-0892 --as-of=03:00Z',
            capturedAt: '2026-11-18 03:01:17 UTC',
            capturedBy: 'capture · postmortem',
          },
          context: WIDE,
        },
      ],
    },
    {
      title: 'In a chat thread',
      description:
        '`compact`: one line of identity, the summary in the default slot, the numbers as pills. The same five parts, smaller.',
      alignTop: true,
      items: [
        {
          props: {
            kind: 'Cluster · Corda',
            identity: 'frankfurt · ceph-prod-07',
            state: { label: 'Healthy', type: 'success' },
            metrics: CLUSTER_METRICS.slice(0, 3),
            command: 'chorusctl cluster status frankfurt/ceph-prod-07',
            capturedAt: '2026-11-19 09:42:14 UTC',
            capturedBy: 'auto',
            compact: true,
          },
          children:
            'Cluster healthy: 2.1k ops/s sustained, 24 ms p50 read latency, all 36 OSDs up and in.',
          context: WIDE,
        },
      ],
    },
  ],
};
