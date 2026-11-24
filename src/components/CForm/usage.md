The form checks values; it does not bind them. Each control keeps its own
`v-model`, and the `CField` around it carries the `name` of that value in the
model, which is the key of its rules. Give the rules the model's type: a
misspelt name is then an error, and each `validator` gets its field's type.

```vue
<script setup lang="ts">
  import { onMounted, reactive, ref } from 'vue';
  import {
    CButton,
    CField,
    CForm,
    CInput,
    CInputNumber,
    type FormExpose,
    type FormRules,
  } from '@clyso/ui-kit';

  interface Bucket {
    name: string;
    quota: number | null;
  }

  const model = reactive<Bucket>({ name: '', quota: 100 });
  const rules: FormRules<Bucket> = {
    name: [
      { required: true },
      { pattern: /^[a-z0-9-]+$/, message: 'Lowercase, digits and hyphens.' },
      {
        validator: async (name) =>
          (await api.taken(name)) ? 'Taken.' : undefined,
      },
    ],
    quota: { required: true, min: 1 },
  };

  const form = ref<FormExpose<Bucket> | null>(null);
  const saving = ref(false);

  // A record loaded later goes in through reset(record), so Reset goes
  // back to it, not to the empty form.
  onMounted(async () => form.value?.reset(await api.load()));

  async function save(bucket: Bucket): Promise<void> {
    saving.value = true;
    await api.save(bucket);
    saving.value = false;
  }
</script>

<template>
  <CForm
    ref="form"
    :model="model"
    :rules="rules"
    :disabled="saving"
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
    >
      <CInputNumber v-model="model.quota" />
    </CField>
    <template #actions>
      <CButton type="reset">Reset</CButton>
      <CButton
        type="submit"
        variant="primary"
        >Create bucket</CButton
      >
    </template>
  </CForm>
</template>
```

- A rule whose name has no `CField` on screen checks nothing: a control
  outside a `CField` is not checked.
- `submit` comes only when every check passes; a `validator` that throws
  fails with its rule's `message` and logs the error.
- An error from the server after the save goes on the field: `CField`'s
  `error`.
