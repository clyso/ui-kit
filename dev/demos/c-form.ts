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
    'Checks, sends and resets a set of fields, as Ant’s `Form`, naive-ui’s `NForm` and Element’s `ElForm`, kept small. A native `<form>`: Enter in a field sends it. `model` holds the values, `rules` the checks by field name; the form checks values but does not bind them: each control keeps its own `v-model`, and the `CField` around it names that value (`name="bucket"` for `model.bucket`) and shows its message the field’s way. `submit` comes only when every check passes; otherwise the first wrong field takes the focus.',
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
  <CButton type="submit" variant="primary">Create bucket</CButton>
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

// Comes only when every check passes.
const toast = useToast();

function save(bucket: Bucket): void {
  toast.success({ title: 'Bucket created', description: bucket.bucket });
}`,
  examples: [
    {
      title: 'A storage form',
      description:
        'A rule is `required`, `min` and `max` (characters of a text, items of a list, the value of a number), a `pattern`, or a `validator` of the app’s own, sync or async, that returns the message. The name is checked by a fake server too: try “logs”; while it asks, the field spins. Reset puts back the first values and clears every message; while the bucket is saved the form is `disabled`. Nothing turns red until the first submit; after it, each change checks its field again.',
      items: [],
      live: { component: FormBucket, source: formBucketSource },
    },
    {
      title: 'Edit a loaded record',
      description:
        'The record comes from the server after the form is on screen: `reset(record)` puts it in the model and makes it what Reset goes back to. Assigning it to the model instead would leave Reset going back to the empty form. After a save, `reset(saved)` makes the saved values the new start. `FormRules<Bucket>` types the rules: a misspelt name is an error, and `submit` hands over a `Bucket`. The form’s `ref` is a `FormExpose<Bucket>`.',
      items: [],
      live: { component: FormLoaded, source: formLoadedSource },
    },
    {
      title: 'When the checks start',
      description:
        '`validateOn`: `submit` (the default) checks nothing before the first submit; `blur` checks a field from the first time it is left, the timing `CField` recommends; `change` from the first change. After a submit every field is checked on each change and blur, whatever it says. `clearValidate()` takes the messages away; `validate()`, `validateField(name)` and `reset()` are there too.',
      items: [],
      live: { component: FormTiming, source: formTimingSource },
    },
    {
      title: 'Read-only and disabled',
      description:
        '`readonly` shows the values and takes no change: a settings page before Edit. `disabled` turns every control and button off, Submit too: while the form is saved, or for a user who may not change it. Neither can be sent.',
      items: [],
      live: { component: FormStates, source: formStatesSource },
    },
  ],
};
