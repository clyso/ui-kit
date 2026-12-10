An attribute the editor has no prop for goes to its native `<textarea>`:
`name`, `autofocus`, `maxlength`, `id`, and a listener such as `@blur`. A
`class` and a `style` go to the frame around it, which is what a layout
places and sizes. It is for a config, a policy or a manifest, up to a few
thousand lines; a log goes in a `CLogViewer`.

**Checking the YAML.** The kit ships no YAML parser. Use the one the app
already has in a `CForm` rule, and name the line in the message: the field
shows it under the editor, and the line numbers find it.

```vue
<script setup lang="ts">
  import { reactive } from 'vue';
  import { load, YAMLException } from 'js-yaml';
  import {
    CButton,
    CCodeEditor,
    CField,
    CForm,
    type FormRules,
  } from '@clyso/ui-kit';

  const model = reactive({ spec: 'pool: rbd-fast\nsize: 3\n' });

  function yamlError(text: string): string | undefined {
    try {
      load(text);
    } catch (error) {
      if (error instanceof YAMLException) {
        return `Line ${error.mark.line + 1}: ${error.reason}.`;
      }

      throw error;
    }

    return undefined;
  }

  const rules: FormRules<typeof model> = {
    spec: [{ required: true }, { validator: yamlError }],
  };

  async function save(): Promise<void> {
    await api.savePool(model.spec);
  }
</script>

<template>
  <CForm
    :model="model"
    :rules="rules"
    validate-on="blur"
    @submit="save"
  >
    <CField
      name="spec"
      label="Pool spec"
    >
      <CCodeEditor v-model="model.spec" />
    </CField>
    <template #actions>
      <CButton
        type="submit"
        variant="solid"
        >Save</CButton
      >
    </template>
  </CForm>
</template>
```

- Tab indents, so it does not leave the field: Esc, then Tab or Shift+Tab,
  does. The two keys show at its corner while it has the focus, in room
  kept under the code, so they never cover a line; a screen reader hears
  the way out with the field. `readonly` and `disabled` leave Tab to the
  page.
- Tab indents with `tabSize` spaces. A `makefile` indents with tab
  characters, as make requires; `indentWithTabs` sets either way for any
  language. Shift+Tab takes one step away, a tab or up to `tabSize`
  spaces, and Enter starts the new line as far in, in the same kind.
- In a `CModal` or a `CDrawer`, the first Esc in the editor stays in it, so
  the dialog does not close on the key that starts the way out; a second
  Esc closes it.
- A value set by the app (a reset, a record loaded again) starts the undo
  history over, as it does in any textarea.
