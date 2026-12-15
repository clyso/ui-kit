<script setup lang="ts">
  import { reactive, ref } from 'vue';
  import { CButton, CField, CForm, CInput, CLoading } from '../../../src';

  const model = reactive({ name: 'photos', quota: '500 GiB' });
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
    <CForm
      :model="model"
      @submit="save"
    >
      <CField
        name="name"
        label="Bucket name"
      >
        <CInput v-model="model.name" />
      </CField>
      <CField
        name="quota"
        label="Quota"
        :hint="
          saved ? 'Saved.' : 'Writes stop when the bucket reaches its quota.'
        "
      >
        <CInput v-model="model.quota" />
      </CField>
      <template #actions>
        <CButton
          type="submit"
          variant="solid"
          >Save</CButton
        >
      </template>
    </CForm>
  </CLoading>
</template>

<style scoped>
  .loading-form {
    width: min(360px, 100%);
  }
</style>
