<script setup lang="ts">
  import { CHelpTip, CText } from '../../../src';

  // The playground's help tip, beside the text it explains.
  defineOptions({ inheritAttrs: false });
</script>

<template>
  <CText>
    Placement groups
    <CHelpTip v-bind="$attrs" />
  </CText>
</template>
