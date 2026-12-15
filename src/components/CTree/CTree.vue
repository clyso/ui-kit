<script setup lang="ts" generic="K extends Key, D = unknown">
  import {
    computed,
    inject,
    nextTick,
    onBeforeUnmount,
    provide,
    ref,
    shallowReactive,
    useSlots,
    warn,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import {
    FIELD_INJECTION_KEY,
    type FieldContext,
  } from '../../composables/useField';
  import { useVirtualList } from '../../composables/useVirtualList';
  import { useLocale } from '../../i18n/useLocale';
  import type { Key } from '../../types/key';
  import type { TreeNode } from '../../types/tree';
  import LoadingVeil from '../CLoading/LoadingVeil.vue';
  import { provideBusy } from '../CLoading/busy';
  import { useDelayedShow, useHeldFocus } from '../CLoading/useLoadingOverlay';
  import CResult from '../CResult/CResult.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import { TREE_HOST_KEY, TREE_KEY, type CheckState } from './context';
  import TreeRow from './TreeRow.vue';

  // Attributes (an id, `aria-labelledby`, a class) go to the tree itself,
  // not to the frame that holds it and its loading spinner.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to its `<ul>`, or to the skeleton
  // in its place while the first rows load.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<HTMLAttributes, 'onLoad' | 'onSelect'> & {
        /** The nodes of the top level. Each node's `children` hold the level below it. */
        data: TreeNode<K, D>[];

        /** The name a screen reader announces for the tree: "Buckets", "Prefixes of photos". */
        ariaLabel?: string;

        /**
         * The keys of the open folders (`v-model:expandedKeys`). If you do
         * not bind it, the tree keeps track of the open folders itself.
         */
        expandedKeys?: K[];

        /**
         * Opens every folder at the start, when `expandedKeys` is not bound.
         * Folders in data that arrives later open too, until the user opens
         * or closes a folder for the first time.
         */
        defaultExpandAll?: boolean;

        /**
         * The key of the selected node (`v-model:selectedKey`). If you do not
         * bind it, the tree keeps track of the selection itself.
         */
        selectedKey?: K | null;

        /**
         * Whether a row can be selected. With `false`, a click on a row only
         * opens or closes it, and no row is ever selected.
         */
        selectable?: boolean;

        /**
         * Adds a checkbox to every row. Checking a folder checks everything
         * inside it. A folder where only some of the contents are checked
         * shows a dash in its checkbox.
         */
        checkable?: boolean;

        /**
         * The keys of the checked nodes (`v-model:checkedKeys`). A folder in
         * the list checks everything inside it, even if its contents are not
         * listed. After the user clicks a checkbox, the list holds every
         * checked node, including folders whose contents are all checked.
         */
        checkedKeys?: K[];

        /** Shows the folder and file icons before each label. */
        showIcon?: boolean;

        /**
         * Loads a folder's children the first time it opens. It is called for
         * a node with `isLeaf: false` and no `children`. Return the children.
         * If the promise is rejected, the folder stays closed, and the user
         * can try to open it again.
         */
        onLoad?: (node: TreeNode<K, D>) => Promise<TreeNode<K, D>[] | void>;

        /**
         * The title of the empty state, shown instead of the rows when `data`
         * is empty. If you leave it out, the locale's text is used ("Nothing
         * here" in English).
         */
        emptyText?: string;

        /**
         * Sets the state of a row's checkbox instead of the tree's own count.
         * Use it when the tree shows only part of a larger tree (for example,
         * a filtered tree select), where a folder is checked or partly
         * checked because of hidden nodes too. Return `undefined` to let the
         * tree decide for that row.
         */
        checkStateOf?: (
          node: TreeNode<K, D>,
        ) => 'on' | 'off' | 'mixed' | undefined;

        /**
         * Marks the top level as loading. With no rows yet, the tree shows
         * skeleton rows (grey placeholder bars). With rows already shown, the
         * rows stay but are dimmed and cannot be used, under a spinner, as in
         * `CDataTable`.
         */
        loading?: boolean;

        /**
         * What a screen reader announces while the tree or a folder's
         * children load. If you leave it out, the locale's word is used
         * ("Loading" in English).
         */
        loadingLabel?: string;

        /**
         * Renders only the rows in view, for trees with thousands of nodes.
         * The tree then scrolls inside itself, so give it a `height` or
         * `max-height` in its `style` or `class`. Without one, it renders
         * every row, and if it is taller than the window it shows a warning
         * once, in development. Every row is assumed to be as tall as the
         * first rows rendered, which depends on the density, so keep each
         * row, slot content included, to one line. Folders open and close at
         * once, without the sliding animation.
         * The keyboard, typing to find a row, the checkboxes and `onLoad`
         * work as usual, and the focused row stays rendered wherever the
         * tree is scrolled.
         */
        virtualScroll?: boolean;
      }
    >(),
    {
      ariaLabel: undefined,
      expandedKeys: undefined,
      defaultExpandAll: false,
      selectedKey: undefined,
      selectable: true,
      checkable: false,
      checkedKeys: undefined,
      showIcon: true,
      onLoad: undefined,
      emptyText: undefined,
      checkStateOf: undefined,
      loading: false,
      loadingLabel: undefined,
      virtualScroll: false,
    },
  );

  const emit = defineEmits<{
    'update:expandedKeys': [keys: K[]];
    'update:selectedKey': [key: K | null];
    'update:checkedKeys': [keys: K[]];
    /**
     * Fires when the user selects a row: by a click, by Enter, or by Space
     * when the tree has no checkboxes (with checkboxes, Space checks the
     * row). It does not fire when `selectable` is `false`.
     */
    select: [node: TreeNode<K, D>];
    /** Fires when a folder opens or closes; `open` is `true` when it opened. */
    expand: [node: TreeNode<K, D>, open: boolean];
  }>();

  defineSlots<{
    /** Replaces the row's text with your own content, such as a tag or a highlight. */
    label?: (props: { node: TreeNode<K, D> }) => unknown;
    /** Your own content at the end of the row, such as a count or a status. */
    suffix?: (props: { node: TreeNode<K, D> }) => unknown;
    /** Replaces the whole empty state when `data` is empty, for example with a `CResult` that has a button. */
    empty?: () => unknown;
  }>();

  const locale = useLocale();
  const emptyTitle = computed(() => props.emptyText ?? locale.value.tree.empty);
  const busyLabel = computed(
    () => props.loadingLabel ?? locale.value.common.loading,
  );

  const slots = useSlots();
  const root = ref<HTMLElement | null>(null);
  const frame = ref<HTMLElement | null>(null);

  // In a tree select's panel the panel scrolls the tree, and the select
  // puts the focus in it.
  const host = inject(TREE_HOST_KEY, null);

  // Rows that are there stay while new ones come, dimmed and out of reach
  // under a spinner, as in CLoading and CDataTable.
  const LOADING_DELAY = 200;

  const refreshing = useDelayedShow(
    () => props.loading && props.data.length > 0,
    () => LOADING_DELAY,
  );

  useHeldFocus(refreshing, root, frame);

  // A menu opened from a row closes as the rows turn inert. Inside a busy
  // CLoading, the tree draws no spinner.
  const outerBusy = provideBusy(refreshing, root);
  const refreshDrawn = computed(
    () => refreshing.value && !outerBusy?.busy.value,
  );

  // Children fetched by `onLoad`, and the folders being fetched now.
  const loaded = ref(new Map<Key, TreeNode[]>());
  const loading = ref(new Set<Key>());
  // The row holding the Tab stop (roving focus).
  const focusedKey = ref<Key | null>(null);
  // The same, and the selected row, as sets a row asks by its own key: a
  // change draws only the rows it touches.
  const stops = shallowReactive(new Set<Key>());
  const chosen = shallowReactive(new Set<Key>());

  watch(
    focusedKey,
    (key, old) => {
      if (old !== undefined && old !== null) {
        stops.delete(old);
      }

      if (key !== null) {
        stops.add(key);
      }
    },
    { immediate: true, flush: 'sync' },
  );

  function childrenOf(node: TreeNode): TreeNode[] | undefined {
    return node.children ?? loaded.value.get(node.key);
  }

  function isFolder(node: TreeNode): boolean {
    return node.children !== undefined || node.isLeaf === false;
  }

  // Every node known so far, with its parent and level.
  interface Entry {
    node: TreeNode;
    parent: Key | null;
  }

  const index = computed(() => {
    const map = new Map<Key, Entry>();
    const walk = (nodes: TreeNode[], parent: Key | null) => {
      for (const node of nodes) {
        map.set(node.key, { node, parent });

        const children = childrenOf(node);

        if (children) {
          walk(children, node.key);
        }
      }
    };

    walk(props.data, null);

    return map;
  });

  // ── Open folders ──

  function allFolderKeys(nodes: TreeNode[]): Key[] {
    return nodes.flatMap((node) => {
      const children = node.children ?? [];

      return isFolder(node)
        ? [node.key, ...allFolderKeys(children)]
        : allFolderKeys(children);
    });
  }

  const ownExpanded = ref<Key[]>(
    props.defaultExpandAll ? allFolderKeys(props.data) : [],
  );
  const expanded = computed(() => props.expandedKeys ?? ownExpanded.value);

  // Data that arrives after the tree is shown opens as the first did,
  // until the reader opens or closes a folder.
  let toggled = false;

  // Watched by the folders' keys: a store filled in place (push, splice)
  // counts as much as a new array.
  watch(
    () => allFolderKeys(props.data).join('\u0000'),
    () => {
      const data = props.data;

      if (
        props.defaultExpandAll &&
        props.expandedKeys === undefined &&
        !toggled
      ) {
        ownExpanded.value = allFolderKeys(data);
      }
    },
  );
  const expandedSet = computed(() => new Set(expanded.value));

  // The keys last set here: two changes in one tick (two loads finishing
  // together) build on each other, not on a bound prop not yet updated.
  let latest: Key[] | null = null;

  watch(
    () => props.expandedKeys,
    () => {
      latest = null;
    },
  );

  function currentExpanded(): Key[] {
    return latest ?? expanded.value;
  }

  function setExpanded(keys: Key[]): void {
    toggled = true;
    latest = keys;
    ownExpanded.value = keys;
    emit('update:expandedKeys', keys as K[]);
    void nextTick(() => {
      latest = null;
    });
  }

  function isOpen(key: Key): boolean {
    return expandedSet.value.has(key);
  }

  // Fetches a folder's children once; asked again while on its way, the
  // same fetch is waited for. The children are kept by key: data refreshed
  // meanwhile (new objects, same keys) still gets them. 'failed' when the
  // fetch fails or the tree no longer holds the folder.
  const inFlight = new Map<Key, Promise<'ok' | 'failed'>>();

  function load(node: TreeNode): Promise<'ok' | 'failed'> {
    if (childrenOf(node) || !props.onLoad) {
      return Promise.resolve('ok');
    }

    const pending = inFlight.get(node.key);

    if (pending) {
      return pending;
    }

    const onLoad = props.onLoad;

    loading.value = new Set(loading.value).add(node.key);

    const run = (async (): Promise<'ok' | 'failed'> => {
      try {
        const children = await onLoad(node as TreeNode<K, D>);
        const current = index.value.get(node.key)?.node;

        if (!current || current.children) {
          return 'failed';
        }

        // Nothing returned is an empty folder, not one to fetch again.
        loaded.value = new Map(loaded.value).set(
          node.key,
          Array.isArray(children) ? children : [],
        );

        return 'ok';
      } catch {
        return 'failed';
      } finally {
        inFlight.delete(node.key);

        const next = new Set(loading.value);

        next.delete(node.key);
        loading.value = next;
      }
    })();

    inFlight.set(node.key, run);

    return run;
  }

  async function open(node: TreeNode): Promise<void> {
    if (isOpen(node.key)) {
      return;
    }

    // A second click while it loads waits for the same fetch.
    if ((await load(node)) !== 'ok' || isOpen(node.key)) {
      return;
    }

    setExpanded([...currentExpanded(), node.key]);
    emit('expand', node as TreeNode<K, D>, true);
  }

  function close(node: TreeNode): void {
    if (!isOpen(node.key)) {
      return;
    }

    setExpanded(currentExpanded().filter((key) => key !== node.key));
    emit('expand', node as TreeNode<K, D>, false);

    // The focus does not stay on a row that has just been hidden.
    const focused = focusedKey.value;

    if (focused !== null && isInside(focused, node.key)) {
      focusedKey.value = node.key;
    }
  }

  // A folder open from the start (`defaultExpandAll`, bound keys) whose
  // children come from `onLoad` fetches them now; one that fails shuts.
  watch(
    [expanded, index],
    ([keys]) => {
      for (const key of keys) {
        const node = index.value.get(key)?.node;

        if (
          node &&
          isFolder(node) &&
          !childrenOf(node) &&
          props.onLoad &&
          !loading.value.has(key)
        ) {
          void load(node).then((result) => {
            if (result === 'failed' && index.value.has(key)) {
              setExpanded(currentExpanded().filter((each) => each !== key));
            }
          });
        }
      }
    },
    { immediate: true },
  );

  // Children fetched for a node the data no longer holds are forgotten, so
  // a node put back (a refresh) is fetched again.
  watch(
    () => props.data,
    () => {
      const keep = new Map<Key, TreeNode[]>();
      const walk = (nodes: TreeNode[]) => {
        for (const node of nodes) {
          const children = node.children ?? loaded.value.get(node.key);

          if (!node.children && children) {
            keep.set(node.key, children);
          }

          if (children) {
            walk(children);
          }
        }
      };

      walk(props.data);

      if (keep.size !== loaded.value.size) {
        loaded.value = keep;
      }
    },
    { deep: true },
  );

  function toggle(node: TreeNode): void {
    if (isOpen(node.key)) {
      close(node);
    } else {
      void open(node);
    }
  }

  function isInside(key: Key, ancestor: Key): boolean {
    let parent = index.value.get(key)?.parent ?? null;

    while (parent !== null) {
      if (parent === ancestor) {
        return true;
      }

      parent = index.value.get(parent)?.parent ?? null;
    }

    return false;
  }

  // ── Selection ──

  const ownSelected = ref<Key | null>(null);
  const selected = computed(() =>
    props.selectedKey === undefined ? ownSelected.value : props.selectedKey,
  );

  watch(
    selected,
    (key) => {
      chosen.clear();

      if (key !== null && key !== undefined) {
        chosen.add(key);
      }
    },
    { immediate: true, flush: 'sync' },
  );

  function isSelected(key: Key): boolean {
    return props.selectable && chosen.has(key);
  }

  function select(node: TreeNode): void {
    if (!props.selectable || node.disabled) {
      return;
    }

    ownSelected.value = node.key;
    emit('update:selectedKey', node.key as K);
    emit('select', node as TreeNode<K, D>);
  }

  // ── Checkboxes ──

  const ownChecked = ref<Key[]>([]);
  const checked = computed(() => props.checkedKeys ?? ownChecked.value);
  // The checked keys and all that checked folders hold, known or loaded
  // later: a folder's check passes down to what is inside it.
  const checkedSet = computed(() => {
    const set = new Set<Key>();
    const add = (node: TreeNode) => {
      set.add(node.key);
      childrenOf(node)?.forEach((child) => {
        if (!child.disabled) {
          add(child);
        }
      });
    };

    for (const key of checked.value) {
      const node = index.value.get(key)?.node;

      if (node) {
        add(node);
      } else {
        set.add(key);
      }
    }

    return set;
  });

  // A folder is checked when it is listed or when all it holds is; it is
  // mixed when some of it is. Memoised per render through the computed.
  const states = computed(() => {
    const memo = new Map<Key, CheckState>();
    const stateOf = (node: TreeNode): CheckState => {
      const known = memo.get(node.key);

      if (known) {
        return known;
      }

      const children = childrenOf(node)?.filter((child) => !child.disabled);
      let state: CheckState;

      if (checkedSet.value.has(node.key)) {
        state = 'on';
      } else if (!children?.length) {
        state = 'off';
      } else {
        const inner = children.map(stateOf);

        state = inner.every((each) => each === 'on')
          ? 'on'
          : inner.some((each) => each !== 'off')
            ? 'mixed'
            : 'off';
      }

      memo.set(node.key, state);

      return state;
    };

    for (const { node } of index.value.values()) {
      stateOf(node);
    }

    return memo;
  });

  function checkState(node: TreeNode): CheckState {
    return (
      props.checkStateOf?.(node as TreeNode<K, D>) ??
      states.value.get(node.key) ??
      'off'
    );
  }

  function check(node: TreeNode): void {
    if (!props.checkable || node.disabled) {
      return;
    }

    // From every row shown checked, folders full by their contents too.
    const next = new Set(checkedSet.value);

    for (const [key, state] of states.value) {
      if (state === 'on') {
        next.add(key);
      }
    }

    const on = checkState(node) !== 'on';
    const mark = (each: TreeNode) => {
      if (each.disabled && each !== node) {
        return;
      }

      if (on) {
        next.add(each.key);
      } else {
        next.delete(each.key);
      }

      childrenOf(each)?.forEach(mark);
    };

    mark(node);

    // Up the branch: a folder is listed only while all it holds is.
    let parent = index.value.get(node.key)?.parent ?? null;

    while (parent !== null) {
      const entry = index.value.get(parent)!;
      const children = (childrenOf(entry.node) ?? []).filter(
        (child) => !child.disabled,
      );
      const full = children.every((child) => next.has(child.key));

      if (full) {
        next.add(parent);
      } else {
        next.delete(parent);
      }

      parent = entry.parent;
    }

    // A folder is listed only for what it really holds: never a disabled
    // one, nor one with a disabled row left unchecked in it (a listed
    // folder means all of it). Deepest first, so a folder dropped here
    // drops the ones above it too. One the app listed itself stays.
    const listed = new Set(checked.value);

    for (const [key, { node: each }] of [...index.value].reverse()) {
      const children = childrenOf(each);

      if (
        next.has(key) &&
        !listed.has(key) &&
        children?.length &&
        (each.disabled || children.some((child) => !next.has(child.key)))
      ) {
        next.delete(key);
      }
    }

    const keys = [...next];

    ownChecked.value = keys;
    emit('update:checkedKeys', keys as K[]);
  }

  // ── Focus and keys ──

  // The rows a reader can see, top to bottom, each with its level and its
  // place among its siblings: what ↑ and ↓ walk, and what `virtualScroll`
  // draws a window of.
  interface Shown {
    node: TreeNode;
    level: number;
    position: number;
    siblings: number;
  }

  const shown = computed(() => {
    const rows: Shown[] = [];
    const walk = (nodes: TreeNode[], level: number) => {
      nodes.forEach((node, at) => {
        rows.push({ node, level, position: at + 1, siblings: nodes.length });

        const children = childrenOf(node);

        if (children && isOpen(node.key)) {
          walk(children, level + 1);
        }
      });
    };

    walk(props.data, 1);

    return rows;
  });

  const visible = computed(() => shown.value.map((row) => row.node.key));

  // One row takes the Tab stop: the focused one, else the selected one if
  // it is in view, else the first.
  // Each key's parent as of the last look: a row taken out of the data is
  // no longer in the index, but its ancestors may still be.
  let parents = new Map<Key, Key | null>();

  watch(
    [visible, selected],
    () => {
      const rows = visible.value;
      const before = parents;

      parents = new Map(
        [...index.value].map(([key, entry]) => [key, entry.parent]),
      );

      if (focusedKey.value !== null && rows.includes(focusedKey.value)) {
        return;
      }

      // Read before the rows are redrawn: the focus is still on the row
      // about to go.
      const hadFocus = Boolean(
        root.value?.contains(document.activeElement) &&
        document.activeElement !== root.value,
      );

      // A focused row that went away hands the stop to its nearest
      // ancestor still in view.
      let key = focusedKey.value;

      while (key !== null && !rows.includes(key)) {
        key = before.get(key) ?? index.value.get(key)?.parent ?? null;
      }

      const next =
        key ??
        (selected.value !== null && rows.includes(selected.value)
          ? selected.value
          : (rows[0] ?? null));

      // In a tree select's panel the select puts the focus back itself.
      if (hadFocus && next !== null && !host) {
        focusRow(next);
      } else {
        focusedKey.value = next;
      }
    },
    { immediate: true },
  );

  // Makes a row the Tab stop, which draws it if it is out of sight, then
  // puts the focus on it, or only scrolls it into view.
  function showRow(key: Key | undefined, focus: boolean): void {
    if (key === undefined) {
      return;
    }

    focusedKey.value = key;
    void nextTick(() => {
      const row = root.value?.querySelector<HTMLElement>(
        `[data-key="${CSS.escape(String(key))}"]`,
      );

      if (focus) {
        row?.focus();
      } else {
        row?.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function focusRow(key: Key | undefined): void {
    showRow(key, true);
  }

  // ── Rows in sight ──

  if (host) {
    const focus = (key?: Key) => focusRow(key ?? focusedKey.value ?? undefined);
    const reveal = (key?: Key) =>
      showRow(key ?? focusedKey.value ?? undefined, false);

    host.focus = focus;
    host.reveal = reveal;
    onBeforeUnmount(() => {
      if (host.focus === focus) {
        host.focus = null;
      }

      if (host.reveal === reveal) {
        host.reveal = null;
      }
    });
  }

  // The row holding the focus, kept drawn until the focus has moved on:
  // a row taken out with the focus in it would drop it.
  const held = ref<Key | null>(null);

  const rowIndex = computed(
    () => new Map(visible.value.map((key, at) => [key, at])),
  );

  const { items: drawn, after: spaceAfter } = useVirtualList(
    computed(() =>
      props.virtualScroll ? (host?.scroller.value ?? root.value) : null,
    ),
    {
      count: () => shown.value.length,
      enabled: () => props.virtualScroll,
      content: root,
      // The Tab stop is always drawn, so Tab reaches the tree.
      keep: () =>
        [focusedKey.value, held.value].flatMap((key) => {
          const at = key === null ? undefined : rowIndex.value.get(key);

          return at === undefined ? [] : [at];
        }),
    },
  );

  function onTreeFocusOut(event: FocusEvent): void {
    if (!root.value?.contains(event.relatedTarget as Node | null)) {
      held.value = null;
    }
  }

  // With no height of the app's, the tree grows with its rows and draws
  // them all: taller than the window and scrolling nothing, it says so,
  // once.
  let warnedHeight = false;

  watch(
    () => (props.virtualScroll && !host ? drawn.value.length : 0),
    (count) => {
      const box = root.value;

      if (
        count > 0 &&
        !warnedHeight &&
        box &&
        box.clientHeight > window.innerHeight &&
        box.scrollHeight <= box.clientHeight + 1
      ) {
        warnedHeight = true;
        warn(
          'CTree: `virtual-scroll` needs a `height` or `max-height`: every row is drawn.',
        );
      }
    },
    { flush: 'post' },
  );

  let typed = '';
  let typedAt = 0;

  // Letters jump to the next row whose label starts with them, as in a
  // file manager; a pause starts a new word.
  function typeAhead(char: string, from: Key): void {
    const now = Date.now();

    typed = now - typedAt > 700 ? char : typed + char;
    typedAt = now;

    // The same letter again moves on to the next row starting with it.
    const repeat = [...typed].every((each) => each === typed[0]);
    const word = repeat ? typed[0] : typed;
    const rows = visible.value;
    const start = rows.indexOf(from) + (word.length === 1 ? 1 : 0);
    const order = [...rows.slice(start), ...rows.slice(0, start)];
    const hit = order.find((key) =>
      index.value
        .get(key)
        ?.node.label.toLowerCase()
        .startsWith(word.toLowerCase()),
    );

    focusRow(hit);
  }

  function onKeydown(event: KeyboardEvent): void {
    const item = (event.target as HTMLElement).closest<HTMLElement>(
      '[role="treeitem"]',
    );
    const key = focusedKey.value;

    if (
      !item ||
      key === null ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }

    const entry = index.value.get(key);

    if (!entry) {
      return;
    }

    const { node } = entry;
    const rows = visible.value;
    const at = rows.indexOf(key);
    let handled = true;

    switch (event.key) {
      case 'ArrowDown':
        focusRow(rows[at + 1]);
        break;

      case 'ArrowUp':
        focusRow(rows[at - 1]);
        break;

      case 'Home':
        focusRow(rows[0]);
        break;

      case 'End':
        focusRow(rows[rows.length - 1]);
        break;

      case 'ArrowRight':
        if (isFolder(node)) {
          if (!isOpen(key)) {
            void open(node);
          } else {
            focusRow(childrenOf(node)?.[0]?.key);
          }
        }

        break;

      case 'ArrowLeft':
        if (isFolder(node) && isOpen(key)) {
          close(node);
        } else if (entry.parent !== null) {
          focusRow(entry.parent);
        }

        break;

      case 'Enter':
        onRowClick(node);
        break;

      case ' ':
        if (props.checkable) {
          check(node);
        } else {
          select(node);
        }

        break;

      default:
        if (event.key.length === 1 && event.key !== ' ') {
          typeAhead(event.key, key);
        } else {
          handled = false;
        }
    }

    if (handled) {
      event.preventDefault();
    }
  }

  // ── Rows ──

  // A folder's row opens and closes it and selects it; a leaf's selects it.
  function onRowClick(node: TreeNode): void {
    focusedKey.value = node.key;

    if (isFolder(node)) {
      toggle(node);
    }

    select(node);
  }

  // The tree's checkboxes are not the control of a field around the tree:
  // they take no `required`, error or message from it.
  provide(FIELD_INJECTION_KEY, undefined as unknown as FieldContext);

  provide(TREE_KEY, {
    focusedKey,
    hasStop: (key) => stops.has(key),
    checkable: computed(() => props.checkable),
    selectable: computed(() => props.selectable),
    showIcon: computed(() => props.showIcon),
    slots,
    childrenOf,
    isFolder,
    isOpen,
    isLoading: (key) => loading.value.has(key),
    loadingLabel: busyLabel,
    isSelected,
    checkState,
    onRowClick,
    onChevronClick: (node) => {
      focusedKey.value = node.key;

      if (isFolder(node)) {
        toggle(node);
      } else {
        select(node);
      }
    },
    onCheck: check,
    onCheckClick: (node) => {
      // The row clicked takes the Tab stop, so Space goes on from there.
      // The focus follows it when it is in the tree or nowhere; a field
      // that holds it (a tree select's filter) keeps it.
      const active = document.activeElement;
      const takes =
        !active ||
        active === document.body ||
        (root.value?.contains(active) ?? false);

      if (takes) {
        focusRow(node.key);
      } else {
        focusedKey.value = node.key;
      }

      check(node);
    },
    onFocus: (key) => {
      focusedKey.value = key;
      held.value = key;
    },
  });
</script>

<template>
  <div
    v-if="data.length"
    ref="frame"
    class="c-tree-frame"
  >
    <ul
      v-bind="$attrs"
      ref="root"
      class="c-tree"
      :class="{
        'c-tree--busy': refreshing,
        'c-tree--scroll': virtualScroll && !host,
      }"
      role="tree"
      :aria-label="ariaLabel"
      :aria-busy="$props.loading || undefined"
      :inert="refreshing || undefined"
      @keydown="onKeydown"
      @focusout="onTreeFocusOut"
    >
      <!-- The rows in sight, one after another, each saying its level and
           place; spacers stand for the rows not drawn. -->
      <template v-if="virtualScroll">
        <template
          v-for="{ index, space } in drawn"
          :key="shown[index]!.node.key"
        >
          <li
            v-if="space > 0"
            class="c-tree__spacer"
            role="none"
            aria-hidden="true"
            :style="{ height: `${space}px` }"
          ></li>
          <TreeRow
            :node="shown[index]!.node"
            :level="shown[index]!.level"
            :position="shown[index]!.position"
            :siblings="shown[index]!.siblings"
            :data-index="index"
            flat
          />
        </template>
        <li
          v-if="spaceAfter > 0"
          class="c-tree__spacer"
          role="none"
          aria-hidden="true"
          :style="{ height: `${spaceAfter}px` }"
        ></li>
      </template>

      <template v-else>
        <TreeRow
          v-for="(node, index) in data"
          :key="node.key"
          :node="node"
          :level="1"
          :position="index + 1"
          :siblings="data.length"
        />
      </template>
    </ul>
    <LoadingVeil
      :shown="refreshDrawn"
      :announce="busyLabel"
    />
  </div>

  <CSkeleton
    v-else-if="$props.loading"
    v-bind="$attrs"
    class="c-tree-empty"
    :repeat="4"
    height="20px"
    gap="10px"
    :aria-label="busyLabel"
  />

  <slot
    v-else
    name="empty"
  >
    <CResult
      class="c-tree-empty"
      size="sm"
      icon="folder"
      :title="emptyTitle"
    />
  </slot>
</template>

<style scoped>
  .c-tree-frame {
    position: relative;
    /* Its veil's layer stays inside it: never over a page's sticky bar. */
    isolation: isolate;
  }

  /* It holds the focus while a refresh makes the rows inert: not a control,
     so no ring around the whole tree. */
  .c-tree-frame:focus {
    outline: none;
  }

  .c-tree {
    padding: 0;
    margin: 0;
    list-style: none;
    transition:
      opacity var(--loading-fade) var(--ease-precise),
      filter var(--loading-fade) var(--ease-precise);
  }

  /* With `virtual-scroll`, the box the rows in sight are drawn in; its
     height is the app's. */
  .c-tree--scroll {
    overflow-y: auto;
  }

  .c-tree--busy {
    opacity: var(--loading-dim);
    filter: blur(var(--loading-blur));
    user-select: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .c-tree {
      transition: none;
    }
  }
</style>
