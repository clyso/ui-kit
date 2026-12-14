**In place of the app's layout.** `CSignInPage` brings its own `CLayout`:
render it instead of the app's `CLayout` on the sign-in route, not inside it.
Give it the `breakpoint` the app's `CLayout` has, if that one moved it.

```vue
<script setup lang="ts">
  import { CLayout, CSignInPage } from '@clyso/ui-kit';
  import { computed } from 'vue';
  import { useRoute } from 'vue-router';

  const route = useRoute();
  const signedOut = computed(() => route.meta.signedOut === true);
</script>

<template>
  <CSignInPage
    v-if="signedOut"
    title="Sign in"
    description="to CLYSO Enterprise Storage"
  >
    <RouterView />
  </CSignInPage>

  <CLayout v-else>
    <!-- the app's header, menu, page and footer -->
  </CLayout>
</template>
```

**The waves need nothing.** The page is a `CCoverPage` with its card in the
middle: the waves fill the window behind the card and the footer, drift, and
catch a light that follows the pointer. Under reduced
motion they stand still; in high contrast and forced colours they are
outlines that keep clear of the header and the footer. On a phone they are a
band across the foot of the page, behind the footer.

**A refused sign-in** shows a `CAlert` with `color="error"` above the form,
in the default slot, never a modal. While the request runs, give the submit
button `loading` and the form `disabled`.

```vue
<CSignInPage title="Sign in">
  <CAlert
    v-model:show="failed"
    color="error"
    title="Wrong email or password"
    closable
  >
    Check both and try again.
  </CAlert>

  <CForm
    :model="model"
    :rules="rules"
    :disabled="signingIn"
    @submit="signIn"
  >
    <CField
      name="email"
      label="Email"
      required
    >
      <CInput
        v-model="model.email"
        type="email"
        autocomplete="username"
      />
    </CField>
    <CField
      name="password"
      label="Password"
      required
    >
      <CInput
        v-model="model.password"
        type="password"
        autocomplete="current-password"
      />
    </CField>

    <template #actions>
      <CButton
        type="submit"
        variant="solid"
        block
        :loading="signingIn"
        >Sign in</CButton
      >
    </template>
  </CForm>
</CSignInPage>
```
