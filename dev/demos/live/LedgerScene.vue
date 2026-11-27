<script setup lang="ts">
  import { computed, ref, useAttrs } from 'vue';
  import {
    CDescriptionItem,
    CDescriptionList,
    CDiffView,
    CDrawer,
    CLedger,
    CTag,
    CText,
    type LedgerRecord,
  } from '../../../src';
  import { LEDGER, LEDGER_DETAIL } from '../patterns-data';

  defineOptions({ inheritAttrs: false });

  // The playground's props, over the scene's own.
  const attrs = useAttrs();
  const props = computed(() => {
    const {
      text: _text,
      selectedKey: _selected,
      'onUpdate:selectedKey': _update,
      ...rest
    } = attrs;

    return rest;
  });

  // Clicking an entry opens its full record on the right. The playground's
  // `selectedKey`, once it has one, is the one shown and written back.
  const picked = ref<string | null>(null);
  const selected = computed<string | null>({
    get: () =>
      'selectedKey' in attrs
        ? ((attrs.selectedKey as string | null) ?? null)
        : picked.value,
    set: (value) => {
      picked.value = value;
      (
        attrs['onUpdate:selectedKey'] as
          ((id: string | null) => void) | undefined
      )?.(value);
    },
  });
  const open = ref(false);
  const record = ref<LedgerRecord | null>(null);
  const detail = computed(() =>
    record.value ? LEDGER_DETAIL[record.value.id] : undefined,
  );

  function show(chosen: LedgerRecord): void {
    record.value = chosen;
    open.value = true;
  }

  function closed(value: boolean): void {
    open.value = value;

    if (!value) {
      selected.value = null;
    }
  }
</script>

<template>
  <CLedger
    v-bind="props"
    v-model:selected-key="selected"
    :data="LEDGER"
    @select="show"
  />

  <CDrawer
    :show="open"
    :eyebrow="record?.action"
    :title="record?.target"
    @update:show="closed"
  >
    <section v-if="record">
      <h3 class="ledger-scene__h">
        <CText eyebrow>Actor and context</CText>
      </h3>
      <CDescriptionList size="sm">
        <template v-if="detail">
          <CDescriptionItem
            v-for="[label, value] in detail.context"
            :key="label"
            :label="label"
            >{{ value }}</CDescriptionItem
          >
        </template>
        <template v-else>
          <CDescriptionItem label="Actor">{{
            record.actor.name
          }}</CDescriptionItem>
          <CDescriptionItem
            v-if="record.actor.via"
            label="Source"
            >{{ record.actor.via }}</CDescriptionItem
          >
        </template>
      </CDescriptionList>
    </section>
    <section v-if="detail">
      <h3 class="ledger-scene__h">
        <CText eyebrow>Diff applied</CText>
      </h3>
      <CDiffView
        :before="detail.before"
        :after="detail.after"
        language="yaml"
        :title="record?.target"
      />
      <CTag
        class="ledger-scene__signed"
        color="success"
        dot
        >Signed · ed25519 · entry hash 3f9a…b81c</CTag
      >
    </section>
  </CDrawer>
</template>

<style scoped>
  .ledger-scene__h {
    margin: 0 0 var(--space-3);
    font-size: var(--text-eyebrow-size);
  }

  .ledger-scene__signed {
    margin-top: var(--space-3);
  }
</style>
