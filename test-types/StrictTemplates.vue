<!--
  An app's template checked with `vueCompilerOptions.strictTemplates`
  against the built package, by `scripts/check-app-types.mjs`: the native
  attributes and listeners each component takes pass, and what is no prop,
  or a prop of the wrong type, still fails.
-->
<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CCard,
    CCheckbox,
    CCodeEditor,
    CColumnPicker,
    CDataTable,
    CDrawer,
    CDropdown,
    CForm,
    CIcon,
    CInput,
    CLogo,
    CModal,
    CPersona,
    CPopover,
    CSelect,
    CSwitch,
    CTabs,
    CTextarea,
    CTree,
    CUploadList,
  } from '@clyso/ui-kit';
  import type {
    SelectOption,
    TabItem,
    TableColumn,
    TreeNode,
  } from '@clyso/ui-kit';

  interface Row {
    id: string;
    name: string;
  }

  const text = ref('');
  const picked = ref<string | null>(null);
  const checked = ref(false);
  const tab = ref('overview');
  const options: SelectOption[] = [{ value: 'a', label: 'A' }];
  const columns: TableColumn<Row>[] = [{ key: 'name', label: 'Name' }];
  const rows: Row[] = [{ id: '1', name: 'one' }];
  const tabs: TabItem<string>[] = [{ key: 'overview', label: 'Overview' }];
  const nodes: TreeNode[] = [{ key: 'a', label: 'a' }];
  const model = { name: '' };

  function onFocus(event: FocusEvent): void {
    void event;
  }

  function onClick(event: MouseEvent): void {
    void event;
  }

  function onKey(event: KeyboardEvent): void {
    void event;
  }
</script>

<template>
  <!-- The native attributes and listeners of the element each one names. -->
  <CButton
    id="save"
    aria-label="Save"
    data-test="save"
    form="settings"
    name="action"
    @click="onClick"
    @focus="onFocus"
  >
    Save
  </CButton>
  <CButton
    variant="link"
    href="https://clyso.com"
    target="_blank"
    rel="noopener"
    @keydown="onKey"
  >
    CLYSO
  </CButton>
  <CInput
    id="name"
    v-model="text"
    aria-label="Name"
    data-test="name"
    autocomplete="username"
    maxlength="64"
    name="name"
    @focus="onFocus"
    @blur="onFocus"
  />
  <CTextarea
    id="notes"
    v-model="text"
    aria-label="Notes"
    data-test="notes"
    name="notes"
    maxlength="500"
    @focus="onFocus"
  />
  <CSelect
    id="pool"
    v-model="picked"
    :options="options"
    aria-label="Pool"
    aria-describedby="pool-hint"
    data-test="pool"
    @focus="onFocus"
  />
  <CCheckbox
    id="agree"
    v-model="checked"
    label="Agree"
    data-test="agree"
    name="agree"
    @focus="onFocus"
  />
  <CSwitch
    id="dark"
    v-model="checked"
    aria-label="Dark"
    data-test="dark"
    name="dark"
    @focus="onFocus"
  />
  <CDataTable
    id="buckets"
    :columns="columns"
    :data="rows"
    row-key="id"
    aria-label="Buckets"
    data-test="buckets"
    @click="onClick"
    @focusin="onFocus"
  />
  <CCard
    id="card"
    title="Cluster"
    href="https://clyso.com"
    target="_blank"
    aria-label="Cluster"
    data-test="card"
    @click="onClick"
  />
  <CTabs
    id="tabs"
    v-model="tab"
    :items="tabs"
    aria-label="Sections"
    data-test="tabs"
    @keydown="onKey"
  />
  <CTree
    id="tree"
    :data="nodes"
    aria-label="Files"
    data-test="tree"
    @focusin="onFocus"
  />
  <CCodeEditor
    id="config"
    v-model="text"
    aria-label="Config"
    data-test="config"
    name="config"
    @focus="onFocus"
  />
  <CLogo
    href="https://clyso.com"
    target="_blank"
    data-test="logo"
  />
  <CPersona
    name="Ada"
    href="https://clyso.com"
    target="_blank"
    data-test="persona"
  />
  <CForm
    id="settings"
    :model="model"
    novalidate
    autocomplete="off"
    data-test="form"
  />
  <CIcon
    name="search"
    aria-hidden="true"
    data-test="icon"
  />
  <CUploadList
    aria-label="Certificates"
    data-test="files"
  />
  <CDropdown
    id="row-actions"
    :options="[]"
    aria-labelledby="actions-heading"
    aria-describedby="menu-hint"
    data-test="menu"
  >
    <CButton>Open</CButton>
  </CDropdown>
  <CPopover
    id="display-panel"
    aria-labelledby="display-heading"
    data-test="display"
  >
    <CButton>Display</CButton>
    <template #content>Compact</template>
  </CPopover>
  <CColumnPicker
    id="bucket-columns"
    :columns="columns"
    aria-describedby="columns-hint"
    data-test="columns"
    form="settings"
  />
  <CModal
    id="pause"
    v-model:show="checked"
    title="Pause replication?"
    aria-describedby="pause-hint"
    data-test="pause"
    class="wide"
    @click="onClick"
    @keydown="onKey"
  />
  <CDrawer
    id="frankfurt"
    v-model:show="checked"
    title="Frankfurt"
    data-test="frankfurt"
    @focusin="onFocus"
  />

  <!-- What must still fail. -->
  <!-- @vue-expect-error not a variant -->
  <CButton variant="nope" />
  <!-- @vue-expect-error no such prop or attribute -->
  <CInput nope="x" />
  <!-- @vue-expect-error a prop of the wrong type -->
  <CSelect :options="42" />
  <!-- @vue-expect-error a prop of the wrong type -->
  <CTextarea :rows="'3'" />
  <!-- @vue-expect-error the kit's `type`, not the native one -->
  <CInput type="checkbox" />
  <!-- @vue-expect-error the kit's `size`, not the native one -->
  <CInput :size="20" />
  <!-- @vue-expect-error the kit's `click` hands a MouseEvent -->
  <CButton @click="onKey" />
  <!-- @vue-expect-error a native listener keeps the native event -->
  <CInput @focus="onKey" />
  <!-- @vue-expect-error the kit's `select` hands a key, not an Event -->
  <CDropdown
    :options="[]"
    @select="(event: Event) => event"
  />
  <!-- @vue-expect-error the kit opens a modal: `show`, not `open` -->
  <CModal open />
</template>
