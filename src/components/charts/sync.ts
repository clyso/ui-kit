import {
  onBeforeUnmount,
  onMounted,
  shallowRef,
  watch,
  type Ref,
  type ShallowRef,
} from 'vue';

/** Where the cursor shared by a group of charts stands. */
export interface ChartCursor {
  /** The chart that put it there: its own symbol, unique across apps. */
  source: symbol;
  /** The time under it, from a chart on a time axis. */
  time?: number;
  /** The x label under it, from a chart on labels. */
  label?: string;
}

/** A group of charts: the cursor they share, and how many are mounted. */
export interface ChartGroup {
  cursor: ShallowRef<ChartCursor | null>;
  members: number;
}

// One cursor per group name, while a chart of the group is mounted. Filled
// only by a chart that joins, in the browser: importing this sets nothing
// up, and a server render joins nothing.
const groups = new Map<string, ChartGroup>();

/**
 * The cursor of the charts that share `group` (ECharts' `connect`,
 * Grafana's shared crosshair): what one chart points at, the others show.
 * `null` while the chart is in no group. A chart that leaves a group, or
 * goes, takes its cursor (`source`) with it.
 */
export function useChartCursor(
  group: Ref<string | undefined>,
  source: symbol,
): Readonly<ShallowRef<ChartGroup | null>> {
  const joined = shallowRef<ChartGroup | null>(null);

  function leave(name: string | undefined): void {
    const entry = name ? groups.get(name) : undefined;

    if (!entry) {
      return;
    }

    if (entry.cursor.value?.source === source) {
      entry.cursor.value = null;
    }

    if (--entry.members <= 0) {
      groups.delete(name as string);
    }
  }

  onMounted(() =>
    watch(
      group,
      (name, before) => {
        leave(before);

        if (!name) {
          joined.value = null;

          return;
        }

        let entry = groups.get(name);

        if (!entry) {
          entry = { cursor: shallowRef(null), members: 0 };
          groups.set(name, entry);
        }

        entry.members += 1;
        joined.value = entry;
      },
      { immediate: true },
    ),
  );

  onBeforeUnmount(() => leave(joined.value ? group.value : undefined));

  return joined;
}
