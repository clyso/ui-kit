<script setup lang="ts">
  import {
    CButton,
    CCard,
    CCoverPage,
    CStack,
    CText,
    CTitle,
  } from '../../../src';
</script>

<template>
  <CCoverPage mobile-waves="bottom">
    <CStack
      justify="center"
      align="center"
    >
      <CCard variant="plain">
        <CStack
          align="center"
          gap="4"
        >
          <CTitle :level="1">Welcome</CTitle>
          <CText
            tag="p"
            tone="muted"
            >Connect your first cluster to start.</CText
          >
          <CButton
            variant="solid"
            size="lg"
            href="#connect"
            >Connect a cluster</CButton
          >
        </CStack>
      </CCard>
    </CStack>
  </CCoverPage>
</template>
