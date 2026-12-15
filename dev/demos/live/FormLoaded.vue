<script setup lang="ts">
  import { onMounted, reactive, ref } from 'vue';
  import {
    CButton,
    CField,
    CForm,
    CInput,
    CInputNumber,
    CLoading,
    useToast,
    type FormExpose,
    type FormRules,
  } from '../../../src';

  interface Bucket {
    bucket: string;
    quota: number | null;
  }

  const model = reactive<Bucket>({ bucket: '', quota: null });
  const rules: FormRules<Bucket> = {
    bucket: [
      { required: true },
      {
        pattern: /^[a-z0-9-]+$/,
        message: 'Use only lowercase letters, digits and hyphens.',
      },
    ],
    quota: { required: true, min: 1, max: 10000 },
  };

  const form = ref<FormExpose<Bucket> | null>(null);
  const loading = ref(true);
  const saving = ref(false);
  const toast = useToast();

  // The "server": the bucket as it is stored, after 700 ms.
  async function load(): Promise<Bucket> {
    await new Promise((done) => setTimeout(done, 700));

    return { bucket: 'invoices-2026', quota: 500 };
  }

  // The record goes in through reset(), so Reset comes back to it.
  async function reload(): Promise<void> {
    loading.value = true;
    form.value?.reset(await load());
    loading.value = false;
  }

  onMounted(reload);

  async function save(bucket: Bucket): Promise<void> {
    saving.value = true;
    await new Promise((done) => setTimeout(done, 800));
    saving.value = false;
    // What was saved is what Reset now goes back to.
    form.value?.reset({ ...bucket });
    toast.success({
      title: 'Bucket saved',
      description: `${bucket.bucket}, ${bucket.quota} GB`,
    });
  }
</script>

<template>
  <CLoading
    class="form-loaded"
    :loading="loading"
    label="Loading the bucket"
  >
    <CForm
      ref="form"
      :model="model"
      :rules="rules"
      :disabled="saving || loading"
      @submit="save"
    >
      <CField
        name="bucket"
        label="Bucket name"
      >
        <CInput v-model="model.bucket" />
      </CField>

      <CField
        name="quota"
        label="Quota"
        hint="In GB, up to 10,000."
      >
        <CInputNumber
          v-model="model.quota"
          :min="1"
          :max="10000"
        >
          <template #suffix>GB</template>
        </CInputNumber>
      </CField>

      <template #actions>
        <CButton type="reset">Reset</CButton>
        <CButton
          type="submit"
          variant="solid"
          :loading="saving"
          >Save</CButton
        >
      </template>
    </CForm>
  </CLoading>
</template>

<style scoped>
  .form-loaded {
    display: block;
    width: min(360px, 100%);
  }
</style>
