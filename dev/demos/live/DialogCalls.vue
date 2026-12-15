<script setup lang="ts">
  import { h, ref } from 'vue';
  import { CButton, CText, useDialog, useToast } from '../../../src';

  const dialog = useDialog();
  const toast = useToast();
  const answer = ref('Nothing asked yet.');

  async function pause(): Promise<void> {
    const confirmed = await dialog.confirm({
      title: 'Pause replication?',
      description:
        'New files keep arriving in Production but are not copied to Backup until you resume.',
      confirmText: 'Pause replication',
    });

    answer.value = confirmed ? 'Paused.' : 'Kept running.';
  }

  async function remove(): Promise<void> {
    const confirmed = await dialog.confirm({
      title: 'Delete lifecycle rule “archive-7y”?',
      description: () =>
        h('p', [
          'Objects in ',
          h(CText, { tone: 'strong', strong: true }, () => 'Invoices'),
          ' stop moving to the cold tier. Those already moved stay there.',
        ]),
      confirmText: 'Delete rule',
      danger: true,
    });

    answer.value = confirmed ? 'Deleted.' : 'Kept.';
  }

  async function restart(): Promise<void> {
    let tries = 0;
    const confirmed = await dialog.confirm({
      title: 'Restart the gateway?',
      description:
        'Requests in flight fail and are retried by the clients. The first try fails on purpose, so you can see that the dialog stays open.',
      confirmText: 'Restart',
      onConfirm: () =>
        new Promise<void>((done, fail) =>
          setTimeout(() => {
            tries += 1;

            if (tries === 1) {
              toast.error('The gateway did not answer. Try again.');
              fail(new Error('timeout'));
            } else {
              done();
            }
          }, 1200),
        ),
    });

    answer.value = confirmed ? 'Restarted.' : 'Not restarted.';
  }

  // A question asked while the first one's action runs opens in front of
  // it; refusing it returns `false`, which keeps the first dialog open with
  // nothing reported.
  async function migrate(): Promise<void> {
    const confirmed = await dialog.confirm({
      title: 'Move Invoices to the cold tier?',
      confirmText: 'Move bucket',
      onConfirm: async () => {
        const stop = await dialog.confirm({
          title: 'Stop the 2 jobs writing to it first?',
          confirmText: 'Stop jobs',
          cancelText: 'Keep them',
        });

        if (!stop) {
          return false;
        }

        await new Promise((done) => setTimeout(done, 800));
      },
    });

    answer.value = confirmed ? 'Moved.' : 'Not moved.';
  }

  async function tell(): Promise<void> {
    await dialog.alert({
      title: 'Replication paused',
      description: 'Backup is 2 h 14 min behind Production.',
      confirmText: 'Got it',
    });
    answer.value = 'Read.';
  }

  // Three asked at once: they come one after another.
  async function queue(): Promise<void> {
    const results = await Promise.all([
      dialog.confirm({ title: 'Remove mcb-prod from the group?' }),
      dialog.confirm({ title: 'Remove mcb-dr from the group?' }),
      dialog.confirm({ title: 'Remove lab-1 from the group?' }),
    ]);

    answer.value = `Removed ${results.filter(Boolean).length} of 3.`;
  }
</script>

<template>
  <div class="dialog-calls">
    <div class="dialog-calls__buttons">
      <CButton @click="pause">Pause replication</CButton>
      <CButton @click="remove">Delete a rule</CButton>
      <CButton @click="restart">Restart, async</CButton>
      <CButton @click="migrate">Ask while busy</CButton>
      <CButton @click="tell">Tell</CButton>
      <CButton @click="queue">Ask three at once</CButton>
    </div>
    <CText
      tag="p"
      aria-live="polite"
    >
      {{ answer }}
    </CText>
  </div>
</template>

<style scoped>
  .dialog-calls {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .dialog-calls__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
</style>
