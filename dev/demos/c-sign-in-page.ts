import { CSignInPage } from '../../src';
import signInBasicSource from './live/SignInBasic.vue?raw';
import signInBrandedSource from './live/SignInBranded.vue?raw';
import signInErrorSource from './live/SignInError.vue?raw';
import signInLoadingSource from './live/SignInLoading.vue?raw';
import signInSsoSource from './live/SignInSso.vue?raw';
import type { ComponentDemo } from '../types';

export const cSignInPageDemo: ComponentDemo = {
  name: 'CSignInPage',
  summary:
    'The sign-in screen, rendered in place of the app\'s `CLayout` on the sign-in route. The form goes in the default slot (a `CForm` ending in `<CButton type="submit" block>`), under `title` and `description`, in one card beside its brand half (the `logo` slot); the minimal `CHeader` sits on top (its `brand` and `end` slots), the `CFooter` at the bottom (the `footer` slot). On a narrow screen the halves stack. The design system\'s waves fill the window behind the card: they drift and catch a light that follows the pointer; without motion they stand still, in high contrast they are outlines.',
  component: CSignInPage,
  playgroundProps: {
    title: 'Sign in',
    description: 'to CLYSO Enterprise Storage',
  },
  slotCode: `<CForm :model="model" :rules="rules" @submit="signIn">
  <CField name="email" label="Email" required>
    <CInput v-model="model.email" type="email" autocomplete="username" />
  </CField>
  <CField name="password" label="Password" required>
    <CInput v-model="model.password" type="password" autocomplete="current-password" />
  </CField>
  <CField name="remember">
    <CCheckbox v-model="model.remember" label="Keep me signed in" />
  </CField>
  <template #actions>
    <CButton type="submit" variant="solid" block>Sign in</CButton>
  </template>
</CForm>`,
  playgroundScript: `import { reactive } from 'vue';
import {
  CButton,
  CCheckbox,
  CField,
  CForm,
  CInput,
  CSignInPage,
  useToast,
  type FormRules,
} from '@clyso/ui-kit';

interface Credentials {
  email: string;
  password: string;
  remember: boolean;
}

const model = reactive<Credentials>({ email: '', password: '', remember: true });

const rules: FormRules<Credentials> = {
  email: { required: true, message: 'Enter the email of your account.' },
  password: { required: true, message: 'Enter your password.' },
};

const toast = useToast();

function signIn(credentials: Credentials): void {
  toast.success({ title: 'Signed in', description: credentials.email });
}`,
  frames: [
    {
      title: 'Sign in',
      description:
        'The defaults: the CLYSO wordmark in the header and in the brand half, a plain `CFooter` at the foot. `title` and `description` stand over the form. Enter in a field or the button sends it; sent empty, the fields say what is missing. Move the pointer over the frame: a light follows it across the waves.',
      height: 760,
      query: 'example=basic&breakpoint=600',
      code: signInBasicSource,
    },
    {
      title: 'Header, logo and footer',
      description:
        "`logo`: the product's name as a `CTitle` with `size=\"display\"` and its tagline as a `CText`; they take the brand half's colours, and the name grows with the half. `brand` replaces the header's logo, `end` fills its end (a `CThemePicker`), `footer` puts a `CFooter` with the app's links and meta in place of the plain one.",
      height: 820,
      query: 'example=branded&breakpoint=600',
      code: signInBrandedSource,
    },
    {
      title: 'Phone',
      description:
        'On a narrow page the halves stack, the brand on top, its name smaller. Below `breakpoint` (768 by default) the header sticks, the footer stacks, and the waves are a band across the foot of the page, behind the footer. Scroll inside the frame.',
      width: 390,
      height: 760,
      query: 'example=branded',
    },
    {
      title: 'Single sign-on',
      description:
        "Buttons for the organisation's identity providers go under the form, in the default slot. The one pressed spins while it is asked; the other waits.",
      height: 820,
      query: 'example=sso&breakpoint=600',
      code: signInSsoSource,
    },
    {
      title: 'Wrong password',
      description:
        'A refused sign-in shows a `CAlert` with `color="error"` above the fields, never a modal. It goes when the next attempt starts. The password here is “demo”.',
      height: 820,
      query: 'example=error&breakpoint=600',
      code: signInErrorSource,
    },
    {
      title: 'Signing in',
      description:
        'While the server answers, the submit button is `loading` and the form `disabled`, so nothing is sent twice. Press Sign in.',
      height: 760,
      query: 'example=loading&breakpoint=600',
      code: signInLoadingSource,
    },
  ],
  examples: [],
};
