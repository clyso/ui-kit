<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CPopconfirm, useToast } from '../../../src';

  const toast = useToast();
  const keys = ref([
    { id: 'AKIA4F2KX7Q', owner: 'Anna Berg, Stockholm' },
    { id: 'AKIA9LM3PZD', owner: 'Jonas Weber, Frankfurt' },
  ]);

  function revoke(id: string): void {
    keys.value = keys.value.filter((key) => key.id !== id);
    toast.success(`Key ${id} revoked`);
  }
</script>

<template>
  <div class="popconfirm-keys">
    <div
      v-for="key in keys"
      :key="key.id"
      class="popconfirm-keys__row"
    >
      <span>
        <code>{{ key.id }}</code> · {{ key.owner }}
      </span>
      <CPopconfirm
        :title="`Revoke key ${key.id}?`"
        description="Scripts using it stop at once."
        confirm-text="Revoke"
        type="danger"
        placement="top-end"
        @confirm="revoke(key.id)"
      >
        <CButton
          size="sm"
          variant="danger-outline"
          >Revoke</CButton
        >
      </CPopconfirm>
    </div>

    <CPopconfirm
      title="Restart gateway rgw-eu-central?"
      description="Open uploads pause for about ten seconds."
      confirm-text="Restart"
      show-icon
      icon="info"
      icon-color="var(--info)"
      @confirm="toast.info('Restarting rgw-eu-central')"
    >
      <CButton icon="refresh">Restart gateway</CButton>
    </CPopconfirm>
  </div>
</template>

<style scoped>
  .popconfirm-keys {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    align-items: flex-start;
    width: min(460px, 100%);
  }

  .popconfirm-keys__row {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }
</style>
