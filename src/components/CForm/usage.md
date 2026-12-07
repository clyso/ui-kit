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
        variant="solid"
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

**A form in a modal or a drawer.** The buttons of a `CModal` or a
`CDrawer` go in its `#footer`, which is outside the form in its body. Tie
them to the form the HTML way: give the form an `id`, and the footer's
Submit `type="submit"` and `form` with that id. A click on it and Enter in
a field then check the form and send `submit`, as a button inside it would;
the form's `#actions` stays empty.

```vue
<script setup lang="ts">
  import { reactive, ref, useId } from 'vue';
  import { CButton, CField, CForm, CInput, CModal } from '@clyso/ui-kit';

  const show = ref(false);
  const saving = ref(false);
  const model = reactive({ name: 'invoices-2026' });
  // One id per instance, so two of these on a page do not collide.
  const formId = useId();

  async function save(): Promise<void> {
    saving.value = true;
    await api.rename(model.name);
    saving.value = false;
    show.value = false;
  }
</script>

<template>
  <CModal
    v-model:show="show"
    title="Rename invoices-2026"
    :persistent="saving"
  >
    <CForm
      :id="formId"
      :model="model"
      :rules="{ name: { required: true } }"
      :disabled="saving"
      @submit="save"
    >
      <CField
        name="name"
        label="New name"
      >
        <CInput v-model="model.name" />
      </CField>
    </CForm>
    <template #footer>
      <CButton
        :disabled="saving"
        @click="show = false"
        >Cancel</CButton
      >
      <CButton
        type="submit"
        :form="formId"
        variant="solid"
        :loading="saving"
        >Rename</CButton
      >
    </template>
  </CModal>
</template>
```

- A button outside the form does not take its `disabled` or `readonly`:
  give Submit `loading` while it saves, Cancel `disabled`, and the modal or
  drawer `persistent`.
- A modal asks for one value, such as a new name. A few fields to create
  something go in a `CDrawer`, beside the list, its actions one under the
  other; a longer form is a page.
