<script setup lang="ts">
  import { reactive, ref } from 'vue';
  import {
    CButton,
    CCodeEditor,
    CField,
    CForm,
    useToast,
    type FormRules,
  } from '../../../src';

  const POLICY = `Version: "2012-10-17"
Statement:
  - Sid: ReadOnlyForAnalytics
    Effect: Allow
    Principal:
      AWS: arn:aws:iam:::user/analytics
    Action:
      - s3:GetObject
      - s3:ListBucket
    Resource:
      - arn:aws:s3:::invoices-2026
      - arn:aws:s3:::invoices-2026/*`;

  const model = reactive({ policy: POLICY });
  const saving = ref(false);
  const toast = useToast();

  // The app's own checks, each naming the line it found: here, an indent
  // made with a tab, and an effect that is not Allow or Deny. A YAML
  // parser plugs in the same way.
  function policyProblem(value: unknown): string | undefined {
    const lines = String(value).split('\n');

    for (const [index, line] of lines.entries()) {
      if (/^ *\t/.test(line)) {
        return `Line ${index + 1}: indent with spaces. YAML does not allow tabs.`;
      }

      const effect = /^\s*Effect:\s*(\S+)/.exec(line)?.[1];

      if (effect && effect !== 'Allow' && effect !== 'Deny') {
        return `Line ${index + 1}: Effect must be Allow or Deny, not ${effect}.`;
      }
    }

    return undefined;
  }

  const rules: FormRules<typeof model> = {
    policy: [
      { required: true, message: 'Write the policy, or paste it.' },
      { validator: policyProblem },
    ],
  };

  async function save(): Promise<void> {
    saving.value = true;
    await new Promise((done) => setTimeout(done, 800));
    saving.value = false;
    toast.success({ title: 'Policy saved', description: 'invoices-2026' });
  }
</script>

<template>
  <CForm
    class="code-editor-policy"
    :model="model"
    :rules="rules"
    validate-on="blur"
    :disabled="saving"
    @submit="save"
  >
    <CField
      name="policy"
      label="Bucket policy"
      hint="Write the policy in YAML. It is checked when you leave the field, and again as you correct it."
    >
      <CCodeEditor
        v-model="model.policy"
        :rows="8"
      />
    </CField>

    <template #actions>
      <CButton type="reset">Reset</CButton>
      <CButton
        type="submit"
        variant="solid"
        :loading="saving"
        >Save policy</CButton
      >
    </template>
  </CForm>
</template>

<style scoped>
  .code-editor-policy {
    width: min(560px, 100%);
  }
</style>
