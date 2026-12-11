<script setup lang="ts">
  import {
    CButton,
    CCoverPage,
    CFooter,
    CLogo,
    CSpace,
    CStack,
    CText,
    CThemePicker,
    CTitle,
    type FooterLink,
  } from '../../../src';

  const links: FooterLink[] = [
    { label: 'About Clyso', href: 'https://clyso.com/about-us/' },
    { label: 'Imprint', href: 'https://clyso.com/imprint/' },
    { label: 'Privacy Policy', href: 'https://clyso.com/privacy-policy/' },
    { label: 'Contact Us', href: 'https://clyso.com/contact/' },
  ];
</script>

<template>
  <CCoverPage>
    <template #brand>
      <CLogo product="CES" />
    </template>

    <template #end="{ mobile }">
      <CSpace
        tag="nav"
        gap="1"
        align="center"
        aria-label="Main"
      >
        <CButton
          v-if="!mobile"
          variant="ghost"
          size="sm"
          href="#docs"
          >Docs</CButton
        >
        <CButton
          v-if="!mobile"
          variant="ghost"
          size="sm"
          href="#support"
          >Support</CButton
        >
        <CThemePicker />
      </CSpace>
    </template>

    <div class="start">
      <CStack
        class="start__copy"
        align="start"
        gap="5"
      >
        <CStack gap="2">
          <CText eyebrow>S3-compatible object storage</CText>
          <CTitle
            class="start__title"
            :level="1"
            size="display"
            >Clyso Enterprise Storage</CTitle
          >
        </CStack>
        <CText
          tag="p"
          size="lg"
          tone="muted"
          >One platform for all your data.</CText
        >
        <CSpace gap="3">
          <CButton
            variant="solid"
            size="lg"
            href="#console"
            >Open the console</CButton
          >
          <CButton
            size="lg"
            href="#docs"
            >Read the docs</CButton
          >
        </CSpace>
      </CStack>
    </div>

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
  </CCoverPage>
</template>

<style scoped>
  /* Two halves: the copy stands in the middle of the left one, clear of
     the waves on the right; on a phone, one column. */
  .start {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
  }

  /* The block is as wide as its words: the title breaks to a column of
     its own, so the block stands in the middle of the half. */
  .start__copy {
    justify-self: center;
  }

  .start__title {
    max-width: 6em;
  }

  @media (max-width: 767px) {
    .start {
      grid-template-columns: minmax(0, 1fr);
    }

    .start__copy {
      justify-self: start;
    }
  }
</style>
