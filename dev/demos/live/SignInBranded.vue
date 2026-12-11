<script setup lang="ts">
  import { reactive } from 'vue';
  import {
    CButton,
    CField,
    CFooter,
    CForm,
    CInput,
    CLogo,
    CSignInPage,
    CText,
    CThemePicker,
    CTitle,
    useToast,
    type FooterLink,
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

  const links: FooterLink[] = [
    { label: 'About Clyso', href: 'https://clyso.com/about-us/' },
    { label: 'Imprint', href: 'https://clyso.com/imprint/' },
    { label: 'Privacy Policy', href: 'https://clyso.com/privacy-policy/' },
    { label: 'Contact Us', href: 'https://clyso.com/contact/' },
  ];

  const toast = useToast();

  function signIn(credentials: Credentials): void {
    toast.success({ title: 'Signed in', description: credentials.email });
  }
</script>

<template>
  <CSignInPage title="Hello! Welcome back">
    <template #brand>
      <CLogo product="CES" />
    </template>

    <template #end>
      <CThemePicker />
    </template>

    <template #logo>
      <CTitle
        tag="div"
        size="display"
        >Clyso Enterprise Storage</CTitle
      >
      <CText strong>One platform for all your data</CText>
    </template>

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

    <template #footer>
      <CFooter
        :items="links"
        mark-href="https://clyso.com"
        mark-label="Clyso website"
      >
        <template #meta>
          <span>© Copyright 2026 Clyso GmbH</span>
          <span>Hohenzollernstraße 27, 80801 München</span>
        </template>
      </CFooter>
    </template>
  </CSignInPage>
</template>
