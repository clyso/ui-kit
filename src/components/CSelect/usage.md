**Options from a server.** With `remote`, the user types in the field and the
select emits `search` with the text. Ask the server, pass its answer as
`options`, and set `loading` while the request runs. Wait for a pause in the
typing before you ask, and use only the answer to the last search. The select
does not filter the options itself, and a picked value keeps its label even
when the next answer no longer contains it. Picking a value or closing the
list empties the field and emits an empty search: answer it with the options
to start from. This works with `multiple` too.

```vue
<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CField, CSelect, type SelectOption } from '@clyso/ui-kit';

  const host = ref<string | null>(null);
  const options = ref<SelectOption[]>([]);
  const loading = ref(false);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let asked = 0;

  function search(text: string): void {
    clearTimeout(timer);

    const ask = ++asked;

    timer = setTimeout(async () => {
      loading.value = true;

      const found = await api.searchHosts(text.trim());

      if (ask === asked) {
        options.value = found.map((name) => ({ value: name, label: name }));
        loading.value = false;
      }
    }, 300);
  }

  search('');
  onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <CField label="Host">
    <CSelect
      v-model="host"
      :options="options"
      :loading="loading"
      remote
      clearable
      @search="search"
    />
  </CField>
</template>
```

**A value that is not in the list.** With `allowCreate`, the typed text
appears at the top of the list, so the user can also pick a name that the
options do not know yet.
