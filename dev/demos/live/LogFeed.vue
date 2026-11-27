<script setup lang="ts">
  import { CLogViewer, type LogLine } from '../../../src';

  const lines: LogLine[] = [
    {
      time: '09:12:04',
      level: 'info',
      source: 'admin',
      message:
        'Anna Berg added the bucket photos-stockholm with versioning on.',
    },
    {
      time: '09:40:31',
      level: 'warn',
      source: 'quota',
      message:
        'photos-frankfurt is at 92% of its 1 TiB quota; uploads stop at 100%, and the owners Jonas Weber and Anna Berg were told by mail.',
    },
    {
      time: '10:02:18',
      level: 'error',
      source: 'replication',
      message:
        'Replication from Frankfurt to Stockholm stopped: the target gateway rgw.sto-2 refused the credentials (403 SignatureDoesNotMatch). Rotate the key on both sides.',
    },
    {
      time: '10:05:55',
      level: 'info',
      source: 'admin',
      message: 'Jonas Weber rotated the key of replication-sto.',
    },
    {
      time: '10:06:12',
      level: 'info',
      source: 'replication',
      message: 'Replication resumed; 12,480 objects behind.',
    },
  ];
</script>

<template>
  <CLogViewer
    :lines="lines"
    newest="top"
    wrap
    :searchable="false"
    height="auto"
    aria-label="Audit events"
  />
</template>
