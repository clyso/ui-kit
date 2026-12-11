<script setup lang="ts">
  import { reactive } from 'vue';
  import {
    CButton,
    CCheckbox,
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
    remember: boolean;
  }

  const model = reactive<Credentials>({
    email: '',
    password: '',
    remember: true,
  });

  const rules: FormRules<Credentials> = {
    email: [
      { required: true, message: 'Enter the email of your account.' },
      {
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: 'Enter an email like name@example.com.',
      },
    ],
    password: { required: true, message: 'Enter your password.' },
  };

  const toast = useToast();

  // Comes only when every check passes.
  function signIn(credentials: Credentials): void {
    toast.success({ title: 'Signed in', description: credentials.email });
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
      <CField name="remember">
        <CCheckbox
          v-model="model.remember"
          label="Keep me signed in"
        />
      </CField>

      <template #actions>
        <CButton
          type="submit"
          variant="solid"
          block
          >Sign in</CButton
        >
      </template>
    </CForm>
  </CSignInPage>
</template>
