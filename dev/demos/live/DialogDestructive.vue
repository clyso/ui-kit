<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CButton,
    CCodeBlock,
    CDescriptionItem,
    CDescriptionList,
    CDialog,
    CField,
    CText,
    CTextarea,
    useToast,
  } from '../../../src';
  import { BUCKET_FACTS } from '../patterns-data';

  // The reason is asked on the page, before the dialog opens: ten
  // characters at least, as the trust ledger asks. The dialog shows it
  // back, with the impact and the same action as a command.
  const toast = useToast();
  const NAME = 'archive-2024-q3';

  const reason = ref(
    'Past retention: not read in 221 days. Confirmed with Anna Berg in PR #4421.',
  );
  const open = ref(false);
  const enough = computed(() => reason.value.trim().length >= 10);

  // The dialog spins while the promise runs and closes when it resolves.
  async function remove(): Promise<void> {
    await new Promise((done) => window.setTimeout(done, 1200));
    toast.success({ title: `Bucket ${NAME} deleted` });
  }

  // Single quotes: nothing typed in the reason runs in a shell.
  function quote(value: string): string {
    return `'${value.replace(/'/g, "'\\''")}'`;
  }
</script>

<template>
  <div class="dialog-destructive">
    <CField
      label="Reason"
      hint="Write at least 10 characters. The reason is saved in the trust ledger."
      required
    >
      <CTextarea
        v-model="reason"
        :rows="2"
      />
    </CField>
    <CButton
      variant="outline"
      color="error"
      icon="trash"
      :disabled="!enough"
      @click="open = true"
      >Delete bucket…</CButton
    >

    <CDialog
      v-model:show="open"
      :title="`Delete bucket ${NAME}`"
      danger
      :confirm-name="NAME"
      confirm-text="Delete bucket"
      :width="520"
      @confirm="remove"
    >
      <CText tag="p">
        This bucket holds
        <CText
          tone="strong"
          strong
          >2.4 TB across 18,402 objects</CText
        >. Deletion is immediate and removes all replicas across 3 clusters.
        This cannot be undone.
      </CText>
      <CDescriptionList size="sm">
        <CDescriptionItem
          v-for="fact in BUCKET_FACTS"
          :key="fact.label"
          :label="fact.label"
          :type="fact.type"
          >{{ fact.value }}</CDescriptionItem
        >
      </CDescriptionList>
      <blockquote class="dialog-destructive__reason">
        <CText>{{ reason }}</CText>
      </blockquote>
      <CCodeBlock
        :code="`chorusctl bucket delete ${NAME} --reason ${quote(reason)}`"
        language="shell"
        title="CLI equivalent"
        wrap
      />
    </CDialog>
  </div>
</template>

<style scoped>
  .dialog-destructive {
    display: grid;
    gap: var(--space-4);
    justify-items: start;
    width: min(520px, 100%);
  }

  .dialog-destructive > :first-child {
    width: 100%;
  }

  .dialog-destructive__reason {
    padding: var(--space-2) var(--space-3);
    line-height: 1.5;
    overflow-wrap: anywhere;
    background: var(--bg-deep);
    border-inline-start: 3px solid var(--error);
  }
</style>
