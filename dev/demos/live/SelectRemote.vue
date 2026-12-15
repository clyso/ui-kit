<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CField, CSelect, CStack, type SelectOption } from '../../../src';

  // The cluster's hosts, as they are stored on the server.
  const HOSTS = [
    ...['fra', 'sto', 'lis', 'osl'].flatMap((site) =>
      ['01', '02', '03', '04', '05', '06'].map((at) => `ceph-${site}-${at}`),
    ),
    ...['fra', 'sto'].flatMap((site) =>
      ['01', '02'].map((at) => `rgw-${site}-${at}`),
    ),
  ];

  // Pretends to be the server's search. After a short delay, it returns the
  // first eight hosts whose names contain the text.
  function searchHosts(text: string): Promise<SelectOption[]> {
    const found = HOSTS.filter((host) => host.includes(text.toLowerCase()))
      .slice(0, 8)
      .map((host) => ({ value: host, label: host }));

    return new Promise((resolve) => setTimeout(() => resolve(found), 600));
  }

  // Each field gets its own search. It waits until the user stops typing for
  // 300 ms, and it shows only the answer to the latest search.
  function useHostSearch() {
    const options = ref<SelectOption[]>([]);
    const loading = ref(false);

    let timer: ReturnType<typeof setTimeout> | undefined;
    let asked = 0;

    function search(text: string): void {
      clearTimeout(timer);

      const ask = ++asked;

      timer = setTimeout(async () => {
        loading.value = true;

        const found = await searchHosts(text.trim());

        if (ask === asked) {
          options.value = found;
          loading.value = false;
        }
      }, 300);
    }

    onBeforeUnmount(() => clearTimeout(timer));

    // Load the first hosts before anything is typed.
    search('');

    return { options, loading, search };
  }

  const one = useHostSearch();
  const several = useHostSearch();

  const host = ref<string | null>(null);
  const drained = ref<string[]>([]);
</script>

<template>
  <CStack class="select-remote">
    <CField
      label="Host"
      hint="Type part of a host name. The server finds the matching hosts."
    >
      <CSelect
        v-model="host"
        :options="one.options.value"
        :loading="one.loading.value"
        placeholder="Search hosts"
        remote
        clearable
        @search="one.search"
      />
    </CField>

    <CField label="Hosts to drain">
      <CSelect
        v-model="drained"
        :options="several.options.value"
        :loading="several.loading.value"
        placeholder="Search hosts"
        remote
        multiple
        clearable
        @search="several.search"
      />
    </CField>
  </CStack>
</template>

<style scoped>
  .select-remote {
    width: min(320px, 100%);
  }
</style>
