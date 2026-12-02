<script setup lang="ts">
  import { CButton, CPopconfirm, useToast } from '../../../src';

  // The playground's props go through to the popconfirm as they are.
  defineOptions({ inheritAttrs: false });

  const toast = useToast();
</script>

<template>
  <CPopconfirm
    title="Delete bucket photos-frankfurt?"
    v-bind="$attrs"
    @confirm="toast.success('Bucket photos-frankfurt deleted')"
  >
    <CButton
      variant="outline"
      color="error"
      icon="trash"
      >Delete bucket</CButton
    >
  </CPopconfirm>
</template>
