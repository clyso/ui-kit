**Use it instead of the app's layout.** `CSignInPage` brings its own
`CLayout`, so render it instead of the app's `CLayout` on the sign-in route,
not inside it. If your app's `CLayout` has a different `breakpoint` from the
default, give the sign-in page the same value.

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

**The waves need no setup.** The page is a `CCoverPage` with a card in the
middle. The waves fill the window behind the card and the footer, drift
slowly, and catch a light that follows the pointer. When the user has turned
motion off (reduced motion), they stand still. In the high-contrast theme and
in forced-colours mode, they are outlines that stay clear of the header and
the footer. On a phone they are a band across the bottom of the page, behind
the footer.

**When the sign-in is refused,** show a `CAlert` with `color="error"` above
the form, in the default slot, never a modal. While the request runs, set
`loading` on the submit button and `disabled` on the form.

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
