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
    'The sign-in page is the full-window screen where users sign in to the app. Render it instead of the app\'s `CLayout` on the sign-in route. In the middle of the page stands a card with two halves: the brand (the `logo` slot) on one side, and on the other the `title`, the `description` and your form. Put the form in the default slot: a `CForm` that ends with `<CButton type="submit" block>`. On a narrow screen the two halves stack. Around the card, the page has a small header (the `brand` and `end` slots), a footer (the `footer` slot) and the design system\'s waves in the background. The waves drift slowly and catch a light that follows the pointer; they stand still when the user has turned motion off, and are drawn as outlines in the high-contrast theme.',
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
        'With the defaults, the CLYSO wordmark is shown in the header and in the brand half, and a plain `CFooter` sits at the bottom. `title` and `description` stand above the form. Press [[enter]] in a field, or the button, to send the form; if a field is empty, it says what is missing. Move the pointer over the frame to see a light follow it across the waves.',
      height: 760,
      query: 'example=basic&breakpoint=600',
      code: signInBasicSource,
    },
    {
      title: 'Header, logo and footer',
      description:
        'The `logo` slot fills the brand half: here with the product\'s name as a `CTitle` with `size="display"` and its tagline as a `CText`. They take the colours of the brand half, and the name grows with it. The `brand` slot replaces the logo in the header, and the `end` slot fills the right end of the header, here with a `CThemePicker`. The `footer` slot replaces the plain footer, here with a `CFooter` that has the app\'s links and details.',
      height: 820,
      query: 'example=branded&breakpoint=600',
      code: signInBrandedSource,
    },
    {
      title: 'Phone',
      description:
        'On a narrow page the two halves stack, with the brand on top and its name smaller. When the window is narrower than `breakpoint` (768 px by default), the page switches to its phone layout: the header stays at the top while the page scrolls, the parts of the footer stack, and the waves become a band across the bottom of the page, behind the footer. Scroll inside the frame to see it.',
      width: 390,
      height: 760,
      query: 'example=branded',
    },
    {
      title: 'Single sign-on',
      description:
        "Single sign-on lets users sign in with an account they already have, such as their company account. Put a button for each of the organisation's identity providers (SAML, OpenID Connect) under the form, in the default slot. Here the pressed button shows a spinner while the provider answers, and the other button is disabled.",
      height: 820,
      query: 'example=sso&breakpoint=600',
      code: signInSsoSource,
    },
    {
      title: 'Wrong password',
      description:
        'When the sign-in is refused, show a `CAlert` with `color="error"` above the fields, never a modal. Here it disappears when the next attempt starts. The password in this example is “demo”.',
      height: 820,
      query: 'example=error&breakpoint=600',
      code: signInErrorSource,
    },
    {
      title: 'Signing in',
      description:
        'While the server checks the sign-in, set `loading` on the submit button and `disabled` on the form, so that nothing is sent twice. Press Sign in to see it.',
      height: 760,
      query: 'example=loading&breakpoint=600',
      code: signInLoadingSource,
    },
  ],
  examples: [],
};
