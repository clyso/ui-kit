import { CForm } from '../../src';
import FormBucket from './live/FormBucket.vue';
import FormLoaded from './live/FormLoaded.vue';
import formLoadedSource from './live/FormLoaded.vue?raw';
import formBucketSource from './live/FormBucket.vue?raw';
import FormScene from './live/FormScene.vue';
import FormStates from './live/FormStates.vue';
import formStatesSource from './live/FormStates.vue?raw';
import FormTiming from './live/FormTiming.vue';
import formTimingSource from './live/FormTiming.vue?raw';
import type { ComponentDemo } from '../types';

export const cFormDemo: ComponentDemo = {
  name: 'CForm',
  summary:
    'A form groups a set of fields, checks their values against rules, and sends or resets them together. Pass the values object in `model` and the checks in `rules`, keyed by field name. The form checks the values but does not bind them: each control keeps its own `v-model`, and the `CField` around it gives the name of that value (`name="bucket"` for `model.bucket`) and shows its message. [[enter]] in a field submits the form. The `submit` event comes only when every check passes; otherwise, the focus moves to the first wrong field.',
  component: CForm,
  scene: FormScene,
  slotCode: `<CField name="bucket" label="Bucket name">
  <CInput v-model="model.bucket" />
</CField>
<CField name="region" label="Data location">
  <CSelect v-model="model.region" :options="cities" />
</CField>
<template #actions>
  <CButton type="reset">Reset</CButton>
  <CButton type="submit" variant="solid">Create bucket</CButton>
</template>`,
  playgroundStyle: 'width: 360px',
  playgroundNames: { model: 'model', rules: 'rules' },
  playgroundEvents: { submit: 'save' },
  playgroundScript: `import { reactive } from 'vue';
import {
  CButton,
  CField,
  CForm,
  CInput,
  CSelect,
  useToast,
  type FormRules,
} from '@clyso/ui-kit';

interface Bucket {
  bucket: string;
  region: string | null;
}

const model = reactive<Bucket>({ bucket: '', region: null });

// Checked by name; each message shows under the CField with that name.
const rules: FormRules<Bucket> = {
  bucket: [
    { required: true },
    { pattern: /^[a-z0-9-]+$/, message: 'Lowercase, digits and hyphens.' },
  ],
  region: { required: true },
};

const cities = [
  { label: 'Frankfurt', value: 'fra' },
  { label: 'Amsterdam', value: 'ams' },
];

// Called only when every check passes.
const toast = useToast();

function save(bucket: Bucket): void {
  toast.success({ title: 'Bucket created', description: bucket.bucket });
}`,
  examples: [
    {
      title: 'A storage form',
      description:
        'A rule can be `required`, `min` and `max` (the length of a text, the number of items in a list, or the value of a number), a `pattern`, or your own `validator`, sync or async, that returns the message. Here a fake server also checks the name: try “logs”; while the check runs, the field shows a spinner. Reset puts back the first values and clears every message. While the bucket is being saved, the form is `disabled`. Nothing turns red until the first submit; after it, each change checks its field again.',
      items: [],
      live: { component: FormBucket, source: formBucketSource },
    },
    {
      title: 'Editing a loaded record',
      description:
        'The record comes from the server after the form is already on screen. `reset(record)` puts it into the model and makes it the state that Reset goes back to. If you assigned it to the model directly, Reset would go back to the empty form. After a save, `reset(saved)` makes the saved values the new starting point. `FormRules<Bucket>` gives the rules a type, so a misspelt field name is an error and `submit` passes a `Bucket`. The form’s `ref` has the type `FormExpose<Bucket>`.',
      items: [],
      live: { component: FormLoaded, source: formLoadedSource },
    },
    {
      title: 'When the checks start',
      description:
        '`validateOn` sets when the checks start. With `submit` (the default), nothing is checked before the first submit. With `blur`, a field is checked from the first time the focus leaves it, which is the timing that `CField` recommends. With `change`, a field is checked from its first change. After a submit, every field is checked on each change and blur, whatever `validateOn` says. `clearValidate()` removes the messages; the form also has `validate()`, `validateField(name)` and `reset()`.',
      items: [],
      live: { component: FormTiming, source: formTimingSource },
    },
    {
      title: 'Read-only and disabled',
      description:
        'A `readonly` form shows the values but does not let the user change them, like a settings page before the user presses Edit. A `disabled` form turns off every control and button, including Submit; use it while the form is being saved, or for a user who may not change it. Neither form can be submitted.',
      items: [],
      live: { component: FormStates, source: formStatesSource },
    },
  ],
};
