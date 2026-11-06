<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CModal } from '../../../src';

  const show = ref(false);

  const CHANGES = [
    'Buckets can be copied to a second city as they are written.',
    'A full disk warns a week ahead, not a day.',
    'Restarts wait for the other servers to hold every copy.',
    'Search finds files by tag as well as by name.',
    'Shared links can expire after a day, a week or a month.',
    'Invitations can be sent to a whole team at once.',
    'The activity log keeps a year, up from 90 days.',
    'Large uploads resume where they stopped.',
    'Dark mode follows the system setting.',
    'Every page works with a screen reader and the keyboard alone.',
    'Exports include who changed what, and when.',
    'Quotas can be set per team as well as per bucket.',
  ];
</script>

<template>
  <CButton @click="show = true">What’s new</CButton>

  <CModal
    v-model:show="show"
    title="What’s new in 2.4"
    description="Released 3 November 2026."
  >
    <p
      v-for="(change, index) in [...CHANGES, ...CHANGES]"
      :key="index"
    >
      {{ change }}
    </p>
    <template #footer>
      <CButton
        variant="primary"
        @click="show = false"
        >Got it</CButton
      >
    </template>
  </CModal>
</template>
