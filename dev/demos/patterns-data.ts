import type {
  CopyFormat,
  EmbedEvent,
  EmbedMetric,
  LedgerRecord,
} from '../../src';

// The same node drain, as a CLI, an API call, a manifest and Terraform.
export const DRAIN_FORMATS: CopyFormat[] = [
  {
    key: 'chorusctl',
    label: 'chorusctl',
    language: 'shell',
    description: 'for a runbook',
    code: `chorusctl cluster drain \\
  --cluster frankfurt-1 \\
  --node node-rack-7-09 \\
  --reason "Pre-RMA, SMART warnings on /dev/sdc" \\
  --max-parallel 3`,
  },
  {
    key: 'curl',
    label: 'curl',
    language: 'shell',
    description: 'the API call',
    code: `curl -X POST https://chorus.example/api/v1/clusters/frankfurt-1/nodes/node-rack-7-09/drain \\
  -H "Authorization: Bearer $CHORUS_TOKEN" \\
  -d '{"reason":"Pre-RMA, SMART warnings on /dev/sdc","maxParallel":3}'`,
  },
  {
    key: 'kubectl',
    label: 'kubectl',
    language: 'yaml',
    description: 'as a resource',
    code: `apiVersion: chorus.clyso.com/v1
kind: NodeDrain
metadata:
  name: node-rack-7-09
spec:
  cluster: frankfurt-1
  maxParallel: 3`,
  },
  {
    key: 'terraform',
    label: 'Terraform',
    description: 'in the infrastructure repo',
    code: `resource "chorus_node_drain" "rack_7_09" {
  cluster      = "frankfurt-1"
  node         = "node-rack-7-09"
  max_parallel = 3
}`,
  },
];

// A destructive action's impact in numbers, for the dialog's body.
export const BUCKET_FACTS: { label: string; value: string; kind?: 'id' }[] = [
  { label: 'Objects', value: '18,402' },
  { label: 'Size', value: '2.4 TB' },
  { label: 'Replicas', value: '3 clusters · Frankfurt, Stockholm, Vienna' },
  { label: 'Last write', value: '2026-04-12 (221 days ago)' },
];

export const CLUSTER_METRICS: EmbedMetric[] = [
  { label: 'Capacity', value: '54 %', sub: '↑ 0.4% / wk' },
  { label: 'PGs active', value: '4,096', sub: '0 stale · 0 degraded' },
  { label: 'OSDs up', value: '36 / 36', sub: 'all in' },
  { label: 'Last write', value: '0.2 s', sub: '09:42:14 UTC' },
];

export const DEGRADED_METRICS: EmbedMetric[] = [
  { label: 'Capacity', value: '82 %', sub: '↑ 4.2% / wk' },
  { label: 'PGs active', value: '2,040 / 2,048', sub: '8 backfilling' },
  { label: 'OSDs up', value: '23 / 24', sub: 'osd.17 out 14 min' },
  { label: 'Repl lag', value: '3.8 s', sub: '→ vienna-1' },
];

export const INCIDENT: EmbedEvent[] = [
  { time: '02:14 UTC', text: 'Quorum lost: mon.b unreachable, mon.c stale' },
  { time: '02:16 UTC', text: 'Writes paused by quiesce-on-quorum-loss' },
  { time: '02:31 UTC', text: 'mon.b restarted by Jonas Weber: quorum 2/3' },
  { time: '02:47 UTC', text: 'mon.c rejoined: fully quorate' },
];

// A replication policy, as Git holds it.
export const POLICY = {
  mode: 'async',
  interval: '60s',
  batchSize: '512MiB',
  retries: 5,
  compress: true,
  pauseOnLag: false,
};

export type Policy = typeof POLICY;

export function policyYaml(policy: Policy): string {
  return `apiVersion: chorus.clyso.com/v1
kind: ReplicationPolicy
metadata:
  name: frankfurt__stockholm
spec:
  source: frankfurt-1
  target: stockholm-1
  mode: ${policy.mode}
  interval: ${policy.interval}
  batchSize: ${policy.batchSize}
  retries: ${policy.retries}
  compress: ${policy.compress}
  pauseOnLag: ${policy.pauseOnLag}
`;
}

// The trust ledger: the last few hours of one platform, newest first.
const MINUTE = 60_000;
const NOW = Date.now();

export const LEDGER: LedgerRecord[] = [
  {
    id: 'l-1',
    at: NOW - 4 * MINUTE,
    impact: 'destructive',
    action: 'Delete · bucket',
    target: 'mcb-archive-2024-q3',
    reason:
      'Per RUNBOOK-2026-Q1-archives: not read in 391 days, past retention. Confirmed with @lho via PR #4421.',
    facts: ['2.4 TB freed', '18,402 objects', '3 replicas', 'incident: none'],
    actor: {
      name: 'Camila Ortega',
      role: 'SRE · platform',
      via: 'via web · MFA · 84.16.219.4',
    },
  },
  {
    id: 'l-2',
    at: NOW - 38 * MINUTE,
    impact: 'high',
    action: 'Update · replication policy',
    target: 'mcb-prod-eu-central-1 → mcb-prod-eu-west-2',
    reason:
      'Async interval from 60s to 15s ahead of the Black Friday peak. SLA agreed with FunkyHardware in #incident-prep-bf26.',
    facts: ['policy: async-15s', 'was: async-60s', 'incident: none'],
    actor: {
      name: 'Camila Ortega',
      role: 'SRE · platform',
      via: 'via chorusctl · key cors-laptop',
    },
  },
  {
    id: 'l-3',
    at: NOW - 86 * MINUTE,
    impact: 'routine',
    action: 'Reconcile · 4 buckets',
    target: 'mcb-prod-eu-central-1',
    reason:
      'Hourly GitOps reconcile: applied the diff from infra/clyso-storage commit 4f2a91c (authored by @lho).',
    facts: ['added: 2', 'updated: 2', 'removed: 0', 'parent: PR #4421'],
    actor: {
      name: 'flux-cd',
      initials: 'FX',
      role: 'automation',
      via: 'on behalf of @lho',
      bot: true,
    },
  },
  {
    id: 'l-4',
    at: NOW - 192 * MINUTE,
    impact: 'destructive',
    action: 'Drain · node',
    target: 'node-rack-7-09 (mcb-prod-eu-central-1)',
    reason:
      'Pre-emptive drain before a disk replacement: SMART warnings on /dev/sdc since 2026-11-04. RMA at 14:00 UTC.',
    facts: ['OSDs migrated: 12', 'capacity: 96 TB', 'ticket: SUP-1188'],
    actor: {
      name: 'Lukas Holzer',
      role: 'SRE · cluster ops',
      via: 'via web · MFA · 91.6.244.18',
    },
  },
  {
    id: 'l-5',
    at: NOW - 296 * MINUTE,
    impact: 'routine',
    action: 'Rotate · access key',
    target: 'FunkyHardware GmbH · prod-write',
    reason:
      '90-day scheduled rotation. The old key is revoked in 6 days; the new one went out through the password manager.',
    facts: ['customer: FunkyHardware', 'scope: prod-write'],
    actor: {
      name: 'key-rotator',
      initials: 'RT',
      role: 'scheduled · weekly',
      via: 'cronjob',
      bot: true,
    },
  },
];

/** What a record's detail pane shows beyond the entry: the session, the diff. */
export const LEDGER_DETAIL: Record<
  string,
  { context: [string, string][]; before: string; after: string }
> = {
  'l-1': {
    context: [
      ['Actor', 'Camila Ortega · cortega@example.com'],
      ['Source', 'web UI'],
      ['Auth', 'SSO · WebAuthn (hardware key)'],
      ['IP', '84.16.219.4 (Frankfurt office)'],
      ['Linked', 'PR #4421 · RUNBOOK-2026-Q1-archives'],
    ],
    before:
      'bucket: mcb-archive-2024-q3\nstate: live\nobjects: 18402\nsize: 2.4TB\n',
    after:
      'bucket: mcb-archive-2024-q3\nstate: tombstone\ntombstoneUntil: 2027-02-17\n',
  },
};
