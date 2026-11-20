<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import type {
    ConfigSurfaceLabels,
    ConfigView,
    DriftEntry,
  } from '../../types/config-surface';
  import CAlert from '../CAlert/CAlert.vue';
  import CEllipsis from '../CEllipsis/CEllipsis.vue';
  import CButton from '../CButton/CButton.vue';
  import CCodeBlock from '../CCodeBlock/CCodeBlock.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CDiffView from '../CDiffView/CDiffView.vue';
  import CSegmented from '../CSegmented/CSegmented.vue';

  interface Props {
    /**
     * The YAML the form stands for now: the canonical text, made by the app
     * from the form's values. What Apply writes.
     */
    yaml: string;

    /** The YAML as applied: what the diff and the pending count compare with. */
    applied: string;

    /** The file, as the repository names it: "replication/eu-central__eu-west.yaml". */
    file?: string;

    /** A quiet line beside the switch: where it is synced from. */
    source?: string;

    /**
     * Keys whose live value is not Git's. While there are any the form is
     * read-only and Apply waits: adopt the live values or reconcile first.
     */
    drift?: DriftEntry[];

    /** A line under the drift's title: when it was found. */
    driftNote?: string;

    /** Apply is running: its button spins, the others wait. */
    loading?: boolean;

    /** The words, for translation. */
    labels?: Partial<ConfigSurfaceLabels>;
  }

  const props = withDefaults(defineProps<Props>(), {
    file: undefined,
    source: undefined,
    drift: () => [],
    driftNote: undefined,
    loading: false,
    labels: () => ({}),
  });

  const emit = defineEmits<{
    /** Write `yaml`; the app re-renders the form from what was written. */
    apply: [yaml: string];
    /** Throw the pending changes away: the app resets the form to `applied`. */
    discard: [];
    /** Make the live values canonical (a commit to Git). */
    adopt: [];
    /** Put Git's values back on the cluster. */
    reconcile: [];
  }>();

  defineSlots<{
    /**
     * The form: the app's own fields, each one key of the YAML. `readonly`
     * while there is drift.
     */
    form?: (props: { readonly: boolean }) => unknown;
  }>();

  /** The view shown: `v-model:view`. */
  const view = defineModel<ConfigView>('view', { default: 'form' });

  const DEFAULT_LABELS: ConfigSurfaceLabels = {
    form: 'Form',
    yaml: 'YAML',
    diff: 'Diff',
    discard: 'Discard',
    showDiff: 'Show diff',
    apply: 'Apply',
    pending: (count) =>
      count === 1 ? '1 change pending' : `${count} changes pending`,
    drifted: (count) =>
      count === 1
        ? '1 key has drifted from Git'
        : `${count} keys have drifted from Git`,
    key: 'Key',
    git: 'Git (canonical)',
    live: 'Live (cluster)',
    adopt: 'Adopt live as canonical',
    reconcile: 'Reconcile to Git',
    viewLabel: 'View as',
  };

  const text = computed(() => ({ ...DEFAULT_LABELS, ...props.labels }));

  const views = computed(() => [
    { value: 'form' as const, label: text.value.form },
    { value: 'yaml' as const, label: text.value.yaml },
    { value: 'diff' as const, label: text.value.diff },
  ]);

  // The YAML as flat paths, "spec.interval" → "15s", list items by index
  // ("targets[1]"): enough of YAML to name what changed. A block (`|`,
  // `>`) is one value; a key with nothing after it and no children is "".
  function flatten(source: string): Map<string, string> {
    const values = new Map<string, string>();
    const stack: { indent: number; path: string; open: boolean }[] = [];
    const counts = new Map<string, number>();
    const lines = source.replace(/\r\n?/g, '\n').split('\n');
    let last: string | undefined;
    let doc = 0;

    const set = (parent: string, path: string, value: string) => {
      // A parent that turns out to have children is no empty value.
      if (parent && values.get(parent) === '') {
        values.delete(parent);
      }

      values.set(path, value);
      last = path;
    };

    let at = 0;

    // A block (`|`, `>`): every line deeper than `level`, blank and "#"
    // lines included.
    const block = (level: number): string => {
      const taken: string[] = [];

      while (at + 1 < lines.length) {
        const next = lines[at + 1];

        if (next.trim() && next.length - next.trimStart().length <= level) {
          break;
        }

        taken.push(next.trim() ? next : '');
        at++;
      }

      return taken.join('\n').trimEnd();
    };

    for (; at < lines.length; at++) {
      const raw = lines[at];
      const trimmed = raw.trim();

      if (!trimmed || trimmed.startsWith('#')) {
        continue;
      }

      // Another document: its paths start over, under its number.
      if (trimmed === '---' || trimmed.startsWith('--- ')) {
        if (values.size || stack.length) {
          doc++;
        }

        stack.length = 0;
        last = undefined;
        continue;
      }

      const indent = raw.length - raw.trimStart().length;
      const item = trimmed === '-' || trimmed.startsWith('- ');

      // A list may sit at its key's own indent, as kubectl writes it.
      while (stack.length) {
        const top = stack[stack.length - 1];

        if (
          top.indent < indent ||
          (item && top.open && top.indent === indent)
        ) {
          break;
        }

        stack.pop();
      }

      let parent = stack[stack.length - 1]?.path ?? (doc ? `[doc ${doc}]` : '');
      let rest = trimmed;
      let level = indent;

      if (item) {
        const index = counts.get(parent) ?? 0;
        const path = `${parent}[${index}]`;

        counts.set(parent, index + 1);
        rest = rest.slice(1).trim();
        level = indent + 2;

        if (values.get(parent) === '') {
          values.delete(parent);
        }

        stack.push({ indent, path, open: false });
        parent = path;

        if (!rest) {
          continue;
        }
      }

      const pair = /^("[^"]*"|'[^']*'|[^\s:"'][^:]*?):(?:\s+(.*))?$/.exec(rest);

      if (item && /^[|>][-+0-9]*$/.test(rest)) {
        set('', parent, `${rest}\n${block(indent)}`);
        continue;
      }

      if (!pair) {
        if (item) {
          set('', parent, rest);
        } else if (last !== undefined) {
          values.set(last, `${values.get(last)}\n${trimmed}`);
        }

        continue;
      }

      const path = parent ? `${parent}.${pair[1].trim()}` : pair[1].trim();
      const value = pair[2]?.trim() ?? '';

      if (/^[|>][-+0-9]*$/.test(value)) {
        set(parent, path, `${value}\n${block(level)}`);
      } else if (value) {
        set(parent, path, value);
      } else {
        set(parent, path, '');
        stack.push({ indent: level, path, open: true });
      }
    }

    return values;
  }

  // The pending changes, key by key: "spec.interval 60s → 15s".
  const changes = computed(() => {
    const before = flatten(props.applied);
    const after = flatten(props.yaml);
    const out: { key: string; from?: string; to?: string }[] = [];

    for (const [key, to] of after) {
      const from = before.get(key);

      if (from !== to) {
        out.push({ key, from, to });
      }
    }

    for (const [key, from] of before) {
      if (!after.has(key)) {
        out.push({ key, from });
      }
    }

    return out;
  });

  // A value in the summary: its first line, 40 characters at most. The
  // whole of it is in the title.
  function cut(value: string, short: boolean): string {
    if (!short) {
      return value;
    }

    const [first] = value.split('\n');
    const line = value.includes('\n') ? `${first} …` : first;

    return line.length > 40 ? `${line.slice(0, 39)}…` : line;
  }

  function describe(
    change: { key: string; from?: string; to?: string },
    short: boolean,
  ): string {
    const { key, from, to } = change;

    if (from !== undefined && to !== undefined) {
      return `${key} ${cut(from, short)} → ${cut(to, short)}`;
    }

    return to !== undefined
      ? `${key} + ${cut(to, short)}`.trimEnd()
      : `${key} − ${cut(from ?? '', short)}`.trimEnd();
  }

  // Any edit counts, even one the summary cannot name.
  const dirty = computed(() => props.yaml !== props.applied);

  const drifting = computed(() => props.drift.length > 0);

  // The drift as last found: the alert keeps it while it folds away, so it
  // closes whole instead of emptying first.
  const shownDrift = ref<DriftEntry[]>(props.drift);

  watch(
    () => props.drift,
    (drift) => {
      if (drift.length) {
        shownDrift.value = drift;
      }
    },
  );
</script>

<template>
  <section class="c-config">
    <div class="c-config__bar">
      <CSegmented
        v-model="view"
        size="sm"
        :options="views"
        :label="text.viewLabel"
      />
      <CEllipsis
        v-if="source"
        class="c-config__source"
        >{{ source }}</CEllipsis
      >
    </div>

    <!-- Opens and closes in place: what is below slides, it does not jump. -->
    <CAlert
      class="c-config__drift"
      type="warning"
      :show="drifting"
      :title="text.drifted(shownDrift.length)"
    >
      <p
        v-if="driftNote"
        class="c-config__drift-note"
      >
        {{ driftNote }}
      </p>
      <table class="c-config__drift-table">
        <thead>
          <tr>
            <th scope="col">
              <span class="c-config__sr">{{ text.key }}</span>
            </th>
            <th scope="col">{{ text.git }}</th>
            <th scope="col">{{ text.live }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="entry in shownDrift"
            :key="entry.key"
          >
            <th
              scope="row"
              class="c-config__key"
            >
              {{ entry.key }}
            </th>
            <td class="c-config__git">{{ entry.git }}</td>
            <td class="c-config__live">{{ entry.live }}</td>
          </tr>
        </tbody>
      </table>
      <template #actions>
        <CButton
          size="sm"
          variant="ghost"
          @click="emit('adopt')"
          >{{ text.adopt }}</CButton
        >
        <CButton
          size="sm"
          variant="primary"
          @click="emit('reconcile')"
          >{{ text.reconcile }}</CButton
        >
      </template>
    </CAlert>

    <div class="c-config__view">
      <div
        v-if="view === 'form'"
        class="c-config__form"
      >
        <slot
          name="form"
          :readonly="drifting || loading"
        ></slot>
      </div>
      <CCodeBlock
        v-else-if="view === 'yaml'"
        :code="yaml"
        language="yaml"
        :title="file"
      />
      <CDiffView
        v-else
        :before="applied"
        :after="yaml"
        language="yaml"
        :title="file"
      />
    </div>

    <CCollapseTransition :show="dirty">
      <div class="c-config__apply">
        <p class="c-config__summary">
          <b>{{ text.pending(Math.max(changes.length, 1)) }}</b>
          <template
            v-for="change in changes.slice(0, 2)"
            :key="change.key"
          >
            <code
              class="c-config__change"
              :title="describe(change, false)"
              >{{ describe(change, true) }}</code
            >
          </template>
          <span v-if="changes.length > 2">…</span>
        </p>
        <div class="c-config__actions">
          <CButton
            variant="ghost"
            :disabled="loading"
            @click="emit('discard')"
            >{{ text.discard }}</CButton
          >
          <CButton
            v-if="view !== 'diff'"
            variant="ghost"
            :disabled="loading"
            @click="view = 'diff'"
            >{{ text.showDiff }}</CButton
          >
          <CButton
            variant="primary"
            :loading="loading"
            :disabled="drifting"
            @click="emit('apply', yaml)"
            >{{ text.apply }}</CButton
          >
        </div>
      </div>
    </CCollapseTransition>
  </section>
</template>

<style scoped>
  .c-config {
    display: grid;
    gap: var(--space-4);
    min-width: 0;
  }

  .c-config__bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    align-items: center;
    justify-content: space-between;
  }

  .c-config__source {
    min-width: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--config-meta-fg);
  }

  .c-config__drift-note {
    margin: 0 0 var(--space-2);
    font-size: var(--fs-xs);
    color: var(--config-meta-fg);
  }

  .c-config__drift-table {
    width: 100%;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    border-collapse: collapse;
  }

  .c-config__drift-table th,
  .c-config__drift-table td {
    padding: var(--space-1) var(--space-3) var(--space-1) 0;
    text-align: left;
    overflow-wrap: anywhere;
    vertical-align: baseline;
  }

  .c-config__drift-table thead th {
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--config-meta-fg);
  }

  .c-config__key {
    font-weight: 400;
    color: var(--config-meta-fg);
  }

  .c-config__git {
    color: var(--config-git-fg);
  }

  .c-config__live {
    color: var(--config-live-fg);
  }

  .c-config__sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .c-config__form {
    padding: var(--space-5);
    background: var(--config-bg);
    border: var(--card-frame);
    border-radius: var(--card-radius);
  }

  /* The apply bar: what is pending, and the way to write it. */
  .c-config__apply {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    align-items: center;
    justify-content: space-between;
    padding: var(--space-3) var(--space-4);
    background: var(--config-apply-bg);
    border: var(--config-apply-frame);
    border-radius: var(--config-radius);
  }

  .c-config__summary {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    align-items: baseline;
    min-width: 0;
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--config-fg);
  }

  .c-config__summary b {
    font-weight: 700;
    color: var(--config-apply-fg);
  }

  .c-config__change {
    padding: 0 4px;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    overflow-wrap: anywhere;
    color: var(--config-fg);
    background: var(--config-bg);
    border-radius: var(--radius-sm);
  }

  .c-config__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-inline-start: auto;
  }
</style>
