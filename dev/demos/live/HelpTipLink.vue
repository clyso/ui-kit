<script setup lang="ts">
  import { CButton, CHelpTip, CText } from '../../../src';
</script>

<template>
  <CText>
    Object lock
    <CHelpTip
      aria-label="Help: object lock"
      :width="320"
    >
      <template #content>
        Keeps every version of an object for the set time: nobody can delete it
        before then, an admin included.
        <CButton
          variant="link"
          color="primary"
          href="#object-lock"
          >Learn more</CButton
        >
      </template>
    </CHelpTip>
  </CText>
</template>
