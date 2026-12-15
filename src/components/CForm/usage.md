The form checks values, but it does not bind them. Each control keeps its own
`v-model`, and the `CField` around it carries the `name` of that value in the
model; the same name is the key of its rules. Give the rules the model's type:
a misspelt name is then an error, and each `validator` gets the type of its
field.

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

- A rule whose name has no `CField` on screen checks nothing, so a control
  outside a `CField` is not checked.
- The `submit` event comes only when every check passes. A `validator` that
  throws fails with its rule's `message` and logs the error.
- To show an error that the server returns after the save, set the `error`
  of the matching `CField`.

**A form in a modal or a drawer.** The buttons of a `CModal` or a
`CDrawer` go in its `#footer`, which lies outside the form in its body. Tie
them to the form in the usual HTML way: give the form an `id`, and give the
footer's Submit button `type="submit"` and `form` with that id. Then a click
on that button, or Enter in a field, checks the form and emits `submit`,
just as a button inside the form would. Leave the form's `#actions` empty.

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

- A button outside the form does not follow the form's `disabled` or
  `readonly`. While the form saves, give Submit `loading`, give Cancel
  `disabled`, and make the modal or drawer `persistent`.
- Use a modal to ask for one value, such as a new name. Put a few fields
  that create something in a `CDrawer` beside the list, with its actions one
  under the other. Give a longer form a page of its own.
