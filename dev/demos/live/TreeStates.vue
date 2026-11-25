<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CResult, CTree, type TreeNode } from '../../../src';

  // The buckets of a cluster, as the gateway lists them: each reload finds
  // more objects in the logs bucket.
  const listed = ref<TreeNode[]>([]);
  const loading = ref(false);
  let reloads = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function list(): TreeNode[] {
    return [
      {
        key: 'photos-frankfurt',
        label: 'photos-frankfurt',
        meta: '1.2 M obj',
        children: [
          { key: 'photos-frankfurt/2026/', label: '2026/', meta: '847 GiB' },
        ],
      },
      {
        key: 'logs-oslo',
        label: 'logs-oslo',
        meta: `${(8.4 + reloads * 0.1).toFixed(1)} M obj`,
      },
      {
        key: 'backups-stockholm',
        label: 'backups-stockholm',
        meta: '412 K obj',
      },
    ];
  }

  function reload() {
    loading.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => {
      listed.value = list();
      reloads += 1;
      loading.value = false;
    }, 1500);
  }

  reload();

  onBeforeUnmount(() => clearTimeout(timer));

  // A cluster with no buckets yet.
  const created = ref<TreeNode[]>([]);

  function createBucket() {
    const n = created.value.length + 1;

    created.value = [
      ...created.value,
      { key: `archive-${n}`, label: `archive-frankfurt-${n}`, meta: '0 obj' },
    ];
  }
</script>

<template>
  <div class="tree-states">
    <section class="tree-states__pane">
      <div class="tree-states__head">
        <span class="tree-states__caption">ceph-fra-01</span>
        <CButton
          size="sm"
          icon="refresh"
          :disabled="loading"
          @click="reload"
          >Reload</CButton
        >
      </div>
      <CTree
        label="Buckets of ceph-fra-01"
        :data="listed"
        :loading="loading"
        loading-text="Listing buckets"
      />
    </section>

    <section class="tree-states__pane">
      <div class="tree-states__head">
        <span class="tree-states__caption">ceph-sto-02</span>
        <CButton
          v-if="created.length"
          size="sm"
          variant="ghost"
          icon="trash"
          @click="created = []"
          >Delete all</CButton
        >
      </div>
      <CTree
        label="Buckets of ceph-sto-02"
        :data="created"
      >
        <template #empty>
          <CResult
            size="sm"
            title="No buckets yet"
            description="Buckets hold the objects that S3 clients upload."
          >
            <template #actions>
              <CButton
                size="sm"
                icon="add"
                @click="createBucket"
                >Create bucket</CButton
              >
            </template>
          </CResult>
        </template>
      </CTree>
    </section>
  </div>
</template>

<style scoped>
  .tree-states {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-6);
    width: 100%;
  }

  .tree-states__pane {
    display: grid;
    flex: 1 1 280px;
    gap: var(--space-3);
    align-content: start;
    max-width: 420px;
  }

  .tree-states__head {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: space-between;
    min-height: 32px;
  }

  .tree-states__caption {
    font-size: var(--fs-sm);
    color: var(--fg-3);
  }
</style>
