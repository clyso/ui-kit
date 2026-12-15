<script setup lang="ts">
  import { onBeforeUnmount, reactive, ref } from 'vue';
  import {
    CAlert,
    CButton,
    CField,
    CForm,
    CInput,
    CSignInPage,
    useToast,
    type FormRules,
  } from '../../../src';

  interface Credentials {
    email: string;
    password: string;
  }

  const model = reactive<Credentials>({
    email: 'anna@example.com',
    password: '',
  });

  const rules: FormRules<Credentials> = {
    email: { required: true, message: 'Enter the email of your account.' },
    password: { required: true, message: 'Enter your password.' },
  };

  const toast = useToast();

  // The last attempt was refused. The banner stays until the next attempt.
  const failed = ref(true);
  const signingIn = ref(false);
  let timer = 0;

  onBeforeUnmount(() => window.clearTimeout(timer));

  // A pretend server. The correct password is "demo".
  function signIn(credentials: Credentials): void {
    failed.value = false;
    signingIn.value = true;
    timer = window.setTimeout(() => {
      signingIn.value = false;

      if (credentials.password !== 'demo') {
        failed.value = true;

        return;
      }

      toast.success({ title: 'Signed in', description: credentials.email });
    }, 800);
  }
</script>

<template>
  <CSignInPage
    title="Sign in"
    description="to CLYSO Enterprise Storage"
  >
    <CAlert
      v-model:show="failed"
      color="error"
      title="Wrong email or password"
      closable
    >
      Check both and try again. In this demo, the password is “demo”.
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
          placeholder="name@example.com"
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
</template>
