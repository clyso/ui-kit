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
        Object lock keeps every version of an object for a set time. Nobody can
        delete it before that time is up, not even an admin.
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
