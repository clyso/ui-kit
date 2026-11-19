<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CField, CInput, CLoading } from '../../../src';

  const name = ref('photos');
  const quota = ref('500 GiB');
  const saving = ref(false);
  const saved = ref(false);

  // The whole form waits on the save: nothing in it can be changed meanwhile,
  // and the overlay says so; the button needs no spinner of its own.
  function save(): void {
    saving.value = true;
    saved.value = false;
    setTimeout(() => {
      saving.value = false;
      saved.value = true;
    }, 2000);
  }
</script>

<template>
  <CLoading
    class="loading-form"
    :loading="saving"
    label="Saving"
  >
    <form
      class="loading-form__fields"
      @submit.prevent="save"
    >
      <CField label="Bucket name">
        <CInput v-model="name" />
      </CField>
      <CField
        label="Quota"
        :hint="saved ? 'Saved.' : 'Writes stop at the quota.'"
      >
        <CInput v-model="quota" />
      </CField>
      <div>
        <CButton
          type="submit"
          variant="primary"
          >Save</CButton
        >
      </div>
    </form>
  </CLoading>
</template>

<style scoped>
  .loading-form {
    width: min(360px, 100%);
  }

  .loading-form__fields {
    display: grid;
    gap: var(--space-4);
  }
</style>
