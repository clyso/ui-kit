<script setup lang="ts">
  import { onBeforeUnmount, reactive, ref } from 'vue';
  import {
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
    password: 'demo',
  });

  const rules: FormRules<Credentials> = {
    email: { required: true, message: 'Enter the email of your account.' },
    password: { required: true, message: 'Enter your password.' },
  };

  const toast = useToast();

  // While the server is answering, the button shows a spinner and the form
  // does not accept input.
  const signingIn = ref(false);
  let timer = 0;

  onBeforeUnmount(() => window.clearTimeout(timer));

  function signIn(credentials: Credentials): void {
    signingIn.value = true;
    timer = window.setTimeout(() => {
      signingIn.value = false;
      toast.success({ title: 'Signed in', description: credentials.email });
    }, 2000);
  }
</script>

<template>
  <CSignInPage
    title="Sign in"
    description="to CLYSO Enterprise Storage"
  >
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
