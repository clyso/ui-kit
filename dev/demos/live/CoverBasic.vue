<script setup lang="ts">
  import {
    CButton,
    CCoverPage,
    CSpace,
    CStack,
    CText,
    CTitle,
  } from '../../../src';
</script>

<template>
  <CCoverPage>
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
