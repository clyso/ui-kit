<script setup lang="ts">
  import { onBeforeUnmount, reactive, ref } from 'vue';
  import {
    CButton,
    CField,
    CForm,
    CInput,
    CSignInPage,
    CText,
    useToast,
    type FormRules,
  } from '../../../src';

  interface Credentials {
    email: string;
    password: string;
  }

  const model = reactive<Credentials>({ email: '', password: '' });

  const rules: FormRules<Credentials> = {
    email: { required: true, message: 'Enter the email of your account.' },
    password: { required: true, message: 'Enter your password.' },
  };

  const toast = useToast();

  function signIn(credentials: Credentials): void {
    toast.success({ title: 'Signed in', description: credentials.email });
  }

  // The identity provider that is being asked. While it answers, the other
  // button is disabled.
  const pending = ref<string | null>(null);
  let timer = 0;

  onBeforeUnmount(() => window.clearTimeout(timer));

  function signInWith(provider: string): void {
    pending.value = provider;
    timer = window.setTimeout(() => {
      pending.value = null;
      toast.success({ title: 'Signed in', description: `Through ${provider}` });
    }, 1000);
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

      <template #actions>
        <CButton
          type="submit"
          variant="solid"
          block
          >Sign in</CButton
        >
      </template>
    </CForm>

    <CText
      tag="p"
      size="sm"
      tone="muted"
      >Or through your organisation’s identity provider:</CText
    >
    <CButton
      icon="key"
      block
      :loading="pending === 'SAML'"
      :disabled="pending !== null && pending !== 'SAML'"
      @click="signInWith('SAML')"
      >Continue with SAML</CButton
    >
    <CButton
      icon="lock"
      block
      :loading="pending === 'OpenID Connect'"
      :disabled="pending !== null && pending !== 'OpenID Connect'"
      @click="signInWith('OpenID Connect')"
      >Continue with OpenID Connect</CButton
    >
  </CSignInPage>
</template>
