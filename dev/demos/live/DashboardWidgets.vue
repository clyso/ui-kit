<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import {
    CBarChart,
    CButton,
    CCard,
    CDashboard,
    CDropdown,
    CGauge,
    CHeatmap,
    CLineChart,
    CResult,
    CSpace,
    CStack,
    CStackedBar,
    CText,
    CTitle,
    type DashboardItem,
    type DropdownOption,
  } from '../../../src';
  import {
    BUCKET_SIZES,
    BUCKET_TRAFFIC,
    GATEWAY_LATENCY,
    HOURS,
    OBJECT_SIZES,
    POOL_IOPS,
    POOLS,
    REPLICATION,
    THROUGHPUT,
  } from '../chart-data';

  // Every widget the user can put on the dashboard: its card's title and
  // the size and limits of a new block.
  const WIDGETS = {
    throughput: { title: 'Throughput', meta: 'MiB/s · 24 h', w: 6, h: 5 },
    iops: { title: 'IOPS by pool', meta: '24 h', w: 6, h: 6 },
    latency: { title: 'Gateway latency', meta: 'ms · 24 h', w: 6, h: 5 },
    capacity: { title: 'Capacity', meta: '1,322 TiB raw', w: 4, h: 6 },
    buckets: { title: 'Largest buckets', meta: 'TiB', w: 4, h: 6 },
    traffic: { title: 'Bucket traffic', meta: 'GiB · 24 h', w: 4, h: 6 },
    pools: { title: 'Space by pool', meta: 'TiB', w: 6, h: 3 },
    objects: { title: 'Object sizes', meta: '1.2 M objects', w: 6, h: 4 },
    replication: {
      title: 'Replication to Stockholm',
      meta: 'GiB per hour · 7 days',
      w: 8,
      h: 6,
    },
  } as const;

  type Widget = keyof typeof WIDGETS;

  const isWidget = (key: unknown): key is Widget =>
    typeof key === 'string' && Object.hasOwn(WIDGETS, key);

  function block(key: Widget, x: number, y: number): DashboardItem {
    const { w, h } = WIDGETS[key];

    return { key, x, y, w, h, minW: 3, minH: 3 };
  }

  const FIRST_LAYOUT: DashboardItem[] = [
    block('throughput', 0, 0),
    block('latency', 6, 0),
    block('capacity', 0, 5),
    block('buckets', 4, 5),
  ];

  // The dashboard keeps nothing: the app saves the layout each time it
  // comes back, here in the browser. It also tells which widgets are on.
  const STORAGE_KEY = 'demo-widgets-dashboard';

  function saved(): DashboardItem[] {
    try {
      const layout: unknown = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? 'null',
      );

      if (
        Array.isArray(layout) &&
        layout.every((item: DashboardItem) => isWidget(item?.key))
      ) {
        return layout as DashboardItem[];
      }
    } catch {
      // Not ours, or not JSON: start from the first layout.
    }

    return FIRST_LAYOUT;
  }

  const layout = ref(saved());
  const editing = ref(false);

  watch(layout, (value) =>
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value)),
  );

  // The widgets not on the dashboard yet.
  const addable = computed<DropdownOption[]>(() =>
    (Object.keys(WIDGETS) as Widget[])
      .filter((key) => !layout.value.some((item) => item.key === key))
      .map((key) => ({ key, label: WIDGETS[key].title })),
  );

  // A new block goes under the others: a `y` past the bottom rises to the
  // first free row.
  function add(key: string | number): void {
    if (isWidget(key)) {
      layout.value = [...layout.value, block(key, 0, Infinity)];
      editing.value = true;
    }
  }

  function remove(key: string | number): void {
    layout.value = layout.value.filter((item) => item.key !== key);
  }

  function reset(): void {
    layout.value = FIRST_LAYOUT;
  }

  const title = (key: string | number) =>
    isWidget(key) ? WIDGETS[key] : { title: String(key), meta: '' };
</script>

<template>
  <CStack
    class="dashboard-widgets"
    gap="5"
  >
    <CSpace justify="space-between">
      <CStack gap="1">
        <CTitle :level="4">My dashboard</CTitle>
        <CText
          size="sm"
          tone="muted"
          >{{
            editing
              ? 'Drag a block by its grip, resize it by its corner, remove it with ×.'
              : `${layout.length} of ${Object.keys(WIDGETS).length} widgets · saved in this browser`
          }}</CText
        >
      </CStack>
      <CSpace>
        <CButton
          v-if="editing"
          variant="ghost"
          icon="refresh"
          @click="reset"
          >Reset layout</CButton
        >
        <CDropdown
          v-if="addable.length && layout.length"
          :options="addable"
          placement="bottom-end"
          @select="add"
        >
          <CButton
            icon="add"
            disclosure="down"
            >Add widget</CButton
          >
        </CDropdown>
        <CButton
          v-if="layout.length"
          :variant="editing ? 'solid' : 'outline'"
          :icon="editing ? 'check' : 'edit'"
          @click="editing = !editing"
          >{{ editing ? 'Done' : 'Edit layout' }}</CButton
        >
      </CSpace>
    </CSpace>

    <CDashboard
      v-model:layout="layout"
      :editable="editing"
    >
      <template #empty>
        <CResult
          size="sm"
          icon="grid"
          title="No widgets on this dashboard"
          description="Add the ones you want to watch."
        >
          <template #actions>
            <CDropdown
              :options="addable"
              @select="add"
            >
              <CButton
                variant="solid"
                icon="add"
                disclosure="down"
                >Add widget</CButton
              >
            </CDropdown>
          </template>
        </CResult>
      </template>

      <template #item="{ item }">
        <CCard
          :title="title(item.key).title"
          :meta="title(item.key).meta"
        >
          <template
            v-if="editing"
            #extra
          >
            <CButton
              variant="ghost"
              size="xs"
              icon="x"
              :label="`Remove ${title(item.key).title}`"
              @click="remove(item.key)"
            />
          </template>

          <CLineChart
            v-if="item.key === 'throughput'"
            :series="THROUGHPUT"
            :x-labels="HOURS"
            fill
          />
          <CLineChart
            v-else-if="item.key === 'iops'"
            :series="POOL_IOPS"
            :x-labels="HOURS"
            fill
          />
          <CLineChart
            v-else-if="item.key === 'latency'"
            :series="GATEWAY_LATENCY"
            :x-labels="HOURS"
            fill
          />
          <CStack
            v-else-if="item.key === 'capacity'"
            align="center"
          >
            <CGauge
              label="Storage used"
              :value="847"
              :max="1322"
              sub="847 / 1,322 TiB"
            />
          </CStack>
          <CBarChart
            v-else-if="item.key === 'buckets'"
            :data="BUCKET_SIZES"
            :limit="6"
          />
          <CBarChart
            v-else-if="item.key === 'traffic'"
            :data="BUCKET_TRAFFIC"
            :series="['Read', 'Written']"
          />
          <CStackedBar
            v-else-if="item.key === 'pools'"
            :data="POOLS"
          />
          <CStackedBar
            v-else-if="item.key === 'objects'"
            :data="OBJECT_SIZES"
            type="sequence"
          />
          <CHeatmap
            v-else-if="item.key === 'replication'"
            :data="REPLICATION"
          />
        </CCard>
      </template>
    </CDashboard>
  </CStack>
</template>

<style scoped>
  .dashboard-widgets {
    width: 100%;
  }
</style>
