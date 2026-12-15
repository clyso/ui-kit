Attributes that the editor has no prop for go to its native `<textarea>`.
Examples are `name`, `autofocus`, `maxlength`, `id`, and listeners such as
`@blur`. A `class` and a `style` go to the frame around the textarea, so use
them to place and size the editor in a layout. The editor is made for a
configuration, a policy or a manifest of up to a few thousand lines. To show
a log, use a `CLogViewer`.

**Checking the YAML.** The kit does not include a YAML parser. Use the
parser that your app already has in a `CForm` rule, and put the line number
in the error message. The field shows the message under the editor, and the
user finds the line by its number.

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

- Tab indents, so it does not move the focus out of the editor. To leave,
  the user presses Esc, then Tab or Shift+Tab. While the editor has the
  focus, these keys are shown in its corner, in space kept below the code,
  so they never cover a line. Screen readers announce the same hint with
  the field. In a `readonly` or `disabled` editor, Tab moves the focus as
  usual.
- Tab indents with `tabSize` spaces. A `makefile` is indented with tab
  characters, because make requires them. `indentWithTabs` chooses tabs or
  spaces for any language. Shift+Tab removes one indent step (one tab
  character, or up to `tabSize` spaces), and Enter starts the new line with
  the same indent, using the same kind of characters.
- In a `CModal` or a `CDrawer`, the first Esc inside the editor does not
  close the dialog, because it starts the way out of the editor. A second
  Esc closes the dialog.
- When the app sets the value itself (for example, a reset, or a record
  loaded again), the undo history starts over, as in any textarea.
