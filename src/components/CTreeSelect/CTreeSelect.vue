<script
  setup
  lang="ts"
  generic="T extends Key | Key[] | null, K extends Key, D = unknown"
>
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    provide,
    ref,
    useId,
    useModel,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useCloseWhenBusy } from '../CLoading/busy';
  import { useFieldControl } from '../../composables/useField';
  import { useFloatingPosition } from '../../composables/useFloatingPosition';
  import { useOverlayTarget } from '../../composables/useOverlayLayer';
  import type { Key } from '../../types/key';
  import type { TreeNode } from '../../types/tree';
  import type { TreeCheckStrategy } from '../../types/tree-select';
  import CResult from '../CResult/CResult.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';
  import CTree from '../CTree/CTree.vue';
  import { TREE_HOST_KEY, type TreeHost } from '../CTree/context';
  import FieldToken from '../CSelect/FieldToken.vue';
  import { useRemovedStatus } from '../CSelect/removedStatus';
  import { useTokenCursor } from '../CSelect/tokenCursor';
  import MatchText from '../CSelect/MatchText.vue';
  import { useFormState } from '../../composables/useFormState';
  import { useLocale } from '../../i18n/useLocale';

  // Attributes (a class, a test id) go to the box, which is what a layout
  // places and a test clicks; the tree is teleported to the overlay layer.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<HTMLAttributes, 'placeholder' | 'onLoad'> & {
        /** The nodes to pick from, in the same shape as for a `CTree`. */
        data: TreeNode<K, D>[];

        /**
         * Grey text shown while nothing is picked. It says what picking means,
         * such as "Any bucket".
         */
        placeholder?: string;

        /**
         * Lets the user type in the field to narrow the tree to the nodes whose
         * label contains the text; the folders that lead to them open. It
         * searches only the nodes that are loaded.
         */
        filterable?: boolean;

        /**
         * Lets the user pick several nodes. `v-model` is then an array of keys,
         * the tree gets checkboxes, each picked node shows as a token (a small
         * chip) in the field, and the tree stays open while the user picks.
         * Typing in the field narrows the tree, as with `filterable`.
         */
        multiple?: boolean;

        /**
         * With `multiple`, decides which checked nodes go into `v-model`.
         * `parent` puts a fully checked folder in place of everything inside
         * it, `child` puts only the nodes without children, and `all` puts
         * every checked node. It has no effect with `checkStrictly`.
         */
        checkStrategy?: TreeCheckStrategy;

        /**
         * With `multiple`, makes each checkbox belong to its own node only.
         * Checking a folder leaves the nodes inside it as they are, and a
         * folder is never checked or half-checked because of its contents.
         * `v-model` lists exactly the checked nodes.
         */
        checkStrictly?: boolean;

        /**
         * Allows only nodes without children to be picked; a click or Enter on
         * a folder opens or closes it. Use it when the pick must be an end
         * item, such as an OSD, and not a bucket or a host.
         */
        leafOnly?: boolean;

        /**
         * Shows the whole path of the picked node in the field, starting with
         * its folders (`default / rack-2 / osd.14`), instead of its label
         * alone.
         */
        showPath?: boolean;

        /** Opens every folder in `data` from the start. */
        defaultExpandAll?: boolean;

        /**
         * A function that fetches a folder's children the first time it opens,
         * like the `onLoad` of a `CTree`. It is called for a node with
         * `isLeaf: false` and no `children`. The children are kept while the
         * select exists, so opening the folder again does not fetch them
         * again.
         */
        onLoad?: (node: TreeNode<K, D>) => Promise<TreeNode<K, D>[] | void>;

        /**
         * With `multiple`, the largest number of tokens to show. The others are
         * replaced by a count, and its tooltip lists them; the field stays one
         * line tall.
         */
        maxTagCount?: number;

        /**
         * Adds a button that empties the select and sets the value to `null`
         * (`[]` with `multiple`). The button replaces the chevron while the
         * pointer is over the field or the focus is in it, and it is always
         * shown on a touch screen.
         */
        clearable?: boolean;

        /**
         * Shows that the nodes are loading: a spinner appears in the field, and
         * the open panel says that it is loading.
         */
        loading?: boolean;

        /**
         * Draws only the rows that are in view in the open tree, like the
         * `virtualScroll` of a `CTree`. Use it for thousands of nodes. The
         * select assumes that every row is as tall as the first ones drawn
         * (this height follows the density). The keys, the filter and the
         * checkboxes work over all the nodes, drawn or not.
         */
        virtualScroll?: boolean;

        /**
         * The height of the field. `md` follows the density. Use `sm` (30 px)
         * for a filter in a toolbar, `lg` (44 px) for a single prominent field,
         * and `touch` (44 px) where the user taps with a finger.
         */
        size?: 'sm' | 'md' | 'lg' | 'touch';

        /**
         * Turns the select off: it cannot be opened or changed. The value stays
         * readable.
         */
        disabled?: boolean;

        /**
         * The select looks normal and can take focus, but it cannot be opened
         * or changed. Use it for a value that the user may read and copy but
         * not edit.
         */
        readonly?: boolean;

        /**
         * Marks the value as wrong: the field gets a red frame, and screen
         * readers hear that the value is invalid (`aria-invalid`). Use it for
         * a select outside a `CField`; inside a field, the field's `error`
         * does this.
         */
        invalid?: boolean;

        /**
         * The name that screen readers announce for a select with no visible
         * label, such as a filter in a toolbar. Inside a `CField`, the field's
         * label names both the select and the tree.
         */
        ariaLabel?: string;

        /**
         * The name that screen readers announce for the clear button. When it
         * is left out, the text comes from the current language ("Clear" in
         * English).
         */
        clearLabel?: string;

        /**
         * The word that screen readers announce for a token's remove button,
         * before the token's label. When it is left out, the text comes from
         * the current language ("Remove Lisbon" in English).
         */
        removeLabel?: string;

        /**
         * The word that screen readers announce when a token is removed,
         * before the token's label. When it is left out, the text comes from
         * the current language ("Removed Lisbon" in English).
         */
        removedLabel?: string;

        /**
         * The text beside the spinner while the tree or a folder's children
         * load; screen readers read it out too. When it is left out, the text
         * comes from the current language ("Loading" in English).
         */
        loadingText?: string;

        /**
         * The key of the picked node, or `null` while nothing is picked. With
         * `multiple`, an array of keys.
         */
        modelValue?: T;
      }
    >(),
    {
      placeholder: undefined,
      filterable: false,
      multiple: false,
      checkStrategy: 'parent',
      checkStrictly: false,
      leafOnly: false,
      showPath: false,
      defaultExpandAll: false,
      onLoad: undefined,
      maxTagCount: undefined,
      clearable: false,
      loading: false,
      virtualScroll: false,
      size: 'md',
      disabled: false,
      readonly: false,
      invalid: false,
      ariaLabel: undefined,
      clearLabel: undefined,
      removeLabel: undefined,
      removedLabel: undefined,
      loadingText: undefined,
    },
  );

  const locale = useLocale();
  const clearName = computed(
    () => props.clearLabel ?? locale.value.common.clear,
  );
  const loadingWord = computed(
    () => props.loadingText ?? locale.value.common.loading,
  );
  const removeName = (label: string) =>
    props.removeLabel === undefined
      ? locale.value.select.remove(label)
      : `${props.removeLabel} ${label}`;
  const removedName = (label: string) =>
    props.removedLabel === undefined
      ? locale.value.select.removed(label)
      : `${props.removedLabel} ${label}`;

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));
  // Read-only (in a read-only form): drawn as usual and focusable, but it
  // neither opens nor clears.
  const isLocked = computed(() => isDisabled.value || isReadonly.value);

  const emit = defineEmits<{
    /**
     * Emitted with the new value for `v-model`. Clearing sets `null` (`[]`
     * with `multiple`), never `undefined`.
     */
    'update:modelValue': [value: T];
    /** Emitted when the user empties the select with the clear button. */
    clear: [];
  }>();

  // `v-model`, as `defineModel()` makes it, kept locally while unbound. The
  // prop and the event are declared by hand so that the event is typed `T`:
  // `defineModel()` types a model with no default `T | undefined`. The prop
  // is read as `T`, as `withDefaults` types a prop typed by a parameter as
  // a possible boolean.
  const model = useModel(props as { modelValue?: T }, 'modelValue');

  defineSlots<{
    /**
     * What the panel shows when the tree has no nodes to show; `search` is
     * the typed text. Screen readers read it out each time it changes as
     * the user types.
     */
    empty?: (props: { search: string }) => unknown;
    /** The text beside the spinner while `loading`. */
    loading?: () => unknown;
    /**
     * Your own text for the count of the tokens that `maxTagCount` hides;
     * `count` is their number.
     */
    more?: (props: { count: number }) => unknown;
    /**
     * Your own content at the end of each row, such as a count or a status.
     * `node` is the row's node.
     */
    suffix?: (props: { node: TreeNode<K, D> }) => unknown;
  }>();

  const {
    fieldId,
    fieldInvalid,
    fieldDescribedBy,
    fieldRequired,
    fieldLabelId,
    fieldLabelled,
  } = useFieldControl();

  // Nine rows and a half: a tree needs more room than a flat list.
  const PANEL_MAX_HEIGHT = 320;

  const overlayTarget = useOverlayTarget();
  const treeId = useId();

  const box = ref<HTMLElement | null>(null);
  const control = ref<HTMLElement | null>(null);
  const panel = ref<HTMLElement | null>(null);

  const isOpen = ref(false);
  const query = ref('');

  const isInvalid = computed(() => props.invalid || fieldInvalid.value);

  // ── The nodes ──

  // Children `onLoad` brought, by key: the tree is made anew each time the
  // panel opens, and the filter, the labels and the checks need them too.
  const fetched = ref(new Map<Key, TreeNode[]>());

  function childrenOf(node: TreeNode): TreeNode[] | undefined {
    return node.children ?? fetched.value.get(node.key);
  }

  function isFolder(node: TreeNode): boolean {
    return node.children !== undefined || node.isLeaf === false;
  }

  interface Entry {
    node: TreeNode;
    parent: Key | null;
  }

  // Every node known, loaded ones too, with its parent; and by the text a
  // row's `data-key` holds.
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

  const byText = computed(
    () => new Map([...index.value.keys()].map((key) => [String(key), key])),
  );

  function ancestorsOf(key: Key): Key[] {
    const keys: Key[] = [];
    let parent = index.value.get(key)?.parent ?? null;

    while (parent !== null) {
      keys.unshift(parent);
      parent = index.value.get(parent)?.parent ?? null;
    }

    return keys;
  }

  function labelOf(key: Key): string {
    const node = index.value.get(key)?.node;

    if (!node) {
      return String(key);
    }

    return props.showPath
      ? [...ancestorsOf(key), key]
          .map((each) => index.value.get(each)?.node.label ?? String(each))
          .join(' / ')
      : node.label;
  }

  function load(node: TreeNode): Promise<TreeNode[] | void> {
    const known = fetched.value.get(node.key);

    if (known) {
      return Promise.resolve(known);
    }

    return props.onLoad!(node as TreeNode<K, D>).then((children) => {
      const list = Array.isArray(children) ? children : [];

      // Kept once the tree has taken them: given back in its data at once,
      // the tree would think the folder changed under it and not open it.
      setTimeout(() => {
        fetched.value = new Map(fetched.value).set(node.key, list);
      });

      return list;
    });
  }

  // ── The value ──

  const values = computed<Key[]>(() => {
    const value = model.value as Key | Key[] | null | undefined;

    if (Array.isArray(value)) {
      return value;
    }

    return value === null || value === undefined ? [] : [value];
  });

  function setModel(value: Key | Key[] | null): void {
    model.value = value as T;
  }

  /** The single select's pick. */
  const selected = computed(() => {
    const value = values.value[0];

    return props.multiple || value === undefined ? null : value;
  });

  /** The tokens, in the order they were picked. */
  const tokens = computed(() =>
    values.value.map((key) => ({ key, label: labelOf(key) })),
  );

  const shownTokens = computed(() =>
    props.maxTagCount === undefined
      ? tokens.value
      : tokens.value.slice(0, Math.max(0, props.maxTagCount)),
  );

  const { said, announce } = useRemovedStatus();
  // With `multiple`, the token ← and → walk to, to remove one from the middle.
  const { cursor: tokenCursor, moveTo: moveTokenCursor } = useTokenCursor(
    () => shownTokens.value.map((token) => token.label),
    announce,
  );

  const hiddenCount = computed(
    () => tokens.value.length - shownTokens.value.length,
  );

  const hiddenLabels = computed(() =>
    tokens.value
      .slice(shownTokens.value.length)
      .map((token) => token.label)
      .join(', '),
  );

  watch(shownTokens, (shown) => {
    if (tokenCursor.value !== null && tokenCursor.value >= shown.length) {
      tokenCursor.value = shown.length > 0 ? shown.length - 1 : null;
    }
  });

  // ── Checks (multiple) ──

  function enabledChildren(node: TreeNode): TreeNode[] {
    return (childrenOf(node) ?? []).filter((child) => !child.disabled);
  }

  // Every checked node: the picked keys and all they hold. Worked out on
  // the whole tree, not the filtered one, so a check made while filtering
  // means what it would without the filter. With `checkStrictly`, the
  // picked keys alone.
  function checkedSet(keys: Key[]): Set<Key> {
    if (props.checkStrictly) {
      return new Set(keys);
    }

    const set = new Set<Key>();
    const add = (node: TreeNode) => {
      set.add(node.key);
      enabledChildren(node).forEach(add);
    };

    for (const key of keys) {
      const node = index.value.get(key)?.node;

      if (node) {
        add(node);
      } else {
        set.add(key);
      }
    }

    // A folder whose contents are all checked counts as checked: all of
    // them, so one holding a disabled row left unchecked (an OSD that is
    // out) does not, and a disabled folder never does.
    const full = (node: TreeNode): boolean => {
      const children = childrenOf(node) ?? [];
      const all = children.map(full).every(Boolean);

      if (children.length > 0 && all && !node.disabled) {
        set.add(node.key);
      }

      return set.has(node.key);
    };

    props.data.forEach(full);

    return set;
  }

  /**
   * The keys `v-model` gets for a set of checked nodes, by `checkStrategy`;
   * with `checkStrictly`, all of them.
   */
  function reduce(set: Set<Key>): Key[] {
    const keep = [...set].filter((key) => {
      const entry = index.value.get(key);

      if (!entry || props.checkStrictly) {
        return true;
      }

      if (props.checkStrategy === 'parent') {
        return entry.parent === null || !set.has(entry.parent);
      }

      if (props.checkStrategy === 'child') {
        return !(childrenOf(entry.node)?.length ?? 0);
      }

      return true;
    });

    // The picked order holds; new keys follow in the tree's order.
    const before = values.value.filter((key) => keep.includes(key));
    const order = [...index.value.keys()];
    const added = keep
      .filter((key) => !before.includes(key))
      .sort((a, b) => order.indexOf(a) - order.indexOf(b));

    return [...before, ...added];
  }

  // Each row's box over the whole tree, handed to the tree: filtered, it
  // would count only the rows it shows, and a folder would read unchecked
  // or full when what is hidden says otherwise.
  const checkStates = computed(() => {
    const set = checkedSet(values.value);
    const memo = new Map<Key, 'on' | 'off' | 'mixed'>();
    const stateOf = (node: TreeNode): 'on' | 'off' | 'mixed' => {
      const known = memo.get(node.key);

      if (known) {
        return known;
      }

      // Shown checked when all it can check is: a disabled row inside
      // does not hold the box back.
      const inner = enabledChildren(node).map(stateOf);
      const state =
        set.has(node.key) ||
        (inner.length > 0 && inner.every((each) => each === 'on'))
          ? 'on'
          : inner.some((each) => each !== 'off')
            ? 'mixed'
            : 'off';

      memo.set(node.key, state);

      return state;
    };

    props.data.forEach(stateOf);

    return memo;
  });

  // With `checkStrictly`, a box is its node's own: on when picked, a
  // disabled row's too, and never mixed.
  const picked = computed(() => new Set(values.value));

  function checkStateOf(node: TreeNode): 'on' | 'off' | 'mixed' | undefined {
    if (props.checkStrictly) {
      return picked.value.has(node.key) ? 'on' : 'off';
    }

    return checkStates.value.get(node.key);
  }

  // A checked folder whose children have just loaded: with `child` or
  // `all` the value now names them, once.
  watch(fetched, () => {
    if (
      !props.multiple ||
      props.checkStrictly ||
      props.checkStrategy === 'parent'
    ) {
      return;
    }

    const next = reduce(checkedSet(values.value));

    if (
      next.length !== values.value.length ||
      next.some((key, at) => key !== values.value[at])
    ) {
      setModel(next);
    }
  });

  /**
   * Checks or unchecks a node and all it holds, and its folders follow;
   * with `checkStrictly`, the node alone.
   */
  function toggleCheck(key: Key, on?: boolean): void {
    const node = index.value.get(key)?.node;

    if (!node || node.disabled) {
      return;
    }

    const set = checkedSet(values.value);
    const turnOn = on ?? checkStateOf(node) !== 'on';

    if (props.checkStrictly) {
      if (turnOn) {
        set.add(key);
      } else {
        set.delete(key);
      }

      setModel(reduce(set));

      return;
    }

    const mark = (each: TreeNode) => {
      if (turnOn) {
        set.add(each.key);
      } else {
        set.delete(each.key);
      }

      enabledChildren(each).forEach(mark);
    };

    mark(node);

    // The folders inside it, deepest first, then those above it: each is
    // checked only while all it holds is (a disabled row left out keeps
    // it unchecked), and a disabled one never.
    const within: TreeNode[] = [];
    const collect = (each: TreeNode) => {
      enabledChildren(each).forEach(collect);
      within.push(each);
    };

    collect(node);

    const folders = [
      ...within,
      ...ancestorsOf(key)
        .reverse()
        .map((each) => index.value.get(each)!.node),
    ];

    for (const folder of folders) {
      const children = childrenOf(folder) ?? [];

      if (children.length === 0) {
        continue;
      }

      if (!folder.disabled && children.every((child) => set.has(child.key))) {
        set.add(folder.key);
      } else {
        set.delete(folder.key);
      }
    }

    setModel(reduce(set));
  }

  // ── The filter ──

  const typesText = computed(() => props.filterable || props.multiple);
  // On a large tree the filter waits for a pause in the typing: each pass
  // redraws thousands of rows, and the words between are not read anyway.
  const LARGE_TREE = 500;
  const FILTER_DELAY = 100;
  const settledQuery = ref('');
  let settleTimer: ReturnType<typeof setTimeout> | undefined;

  watch(query, (text) => {
    clearTimeout(settleTimer);

    if (text.trim() === '' || index.value.size < LARGE_TREE) {
      settledQuery.value = text;
    } else {
      settleTimer = setTimeout(() => {
        settledQuery.value = query.value;
      }, FILTER_DELAY);
    }
  });

  onBeforeUnmount(() => clearTimeout(settleTimer));

  const filterText = computed(() =>
    typesText.value ? settledQuery.value.trim().toLowerCase() : '',
  );

  function matches(node: TreeNode): boolean {
    return node.label.toLowerCase().includes(filterText.value);
  }

  /**
   * What the tree shows: with a filter, the matching nodes with all they
   * hold, and the folders on the way to them; plus those folders' keys,
   * to be opened.
   */
  interface Shown {
    source: TreeNode;
    children: TreeNode[];
    out: TreeNode;
  }

  // The copies the last filter made, by key.
  let lastShown = new Map<Key, Shown>();

  const filtered = computed(() => {
    if (filterText.value === '') {
      return { nodes: props.data, open: [] as Key[] };
    }

    const toOpen: Key[] = [];
    const made = new Map<Key, Shown>();
    // A node is given as it is wherever it can be, and a cut-down copy is
    // reused while what it shows is the same: the tree then redraws only
    // the rows the new text changes.
    const shownAs = (node: TreeNode, children: TreeNode[]): TreeNode => {
      if (children === node.children) {
        return node;
      }

      const last = lastShown.get(node.key);
      const same =
        last !== undefined &&
        last.source === node &&
        last.children.length === children.length &&
        last.children.every((child, at) => child === children[at]);
      const out = same ? last.out : { ...node, children };

      made.set(node.key, { source: node, children, out });

      return out;
    };
    const walk = (nodes: TreeNode[]): TreeNode[] =>
      nodes.flatMap((node): TreeNode[] => {
        const children = childrenOf(node);
        const inner = children ? walk(children) : [];

        if (inner.length > 0) {
          toOpen.push(node.key);
        }

        if (matches(node)) {
          return [children ? shownAs(node, children) : node];
        }

        return inner.length > 0 ? [shownAs(node, inner)] : [];
      });

    const nodes = walk(props.data);

    lastShown = made;

    return { nodes, open: toOpen };
  });

  /** The tree is drawn: neither loading nor narrowed to nothing. */
  const hasTree = computed(
    () => !props.loading && filtered.value.nodes.length > 0,
  );

  // ── Open folders ──

  function allFolderKeys(nodes: TreeNode[]): Key[] {
    return nodes.flatMap((node) =>
      isFolder(node)
        ? [node.key, ...allFolderKeys(node.children ?? [])]
        : allFolderKeys(node.children ?? []),
    );
  }

  const expanded = ref<Key[]>(
    props.defaultExpandAll ? allFolderKeys(props.data) : [],
  );
  // The folders open before the filter opened its own, given back after.
  let beforeFilter: Key[] | null = null;

  watch(
    () => [filterText.value === '', filtered.value.open.join('\u0000')],
    () => {
      if (filterText.value === '') {
        if (beforeFilter) {
          expanded.value = beforeFilter;
          beforeFilter = null;
        }

        return;
      }

      beforeFilter ??= expanded.value;
      expanded.value = filtered.value.open;
    },
  );

  // ── What the field shows ──

  const typesInField = computed(() => typesText.value && isOpen.value);

  const shownText = computed(() =>
    typesInField.value || props.multiple
      ? query.value
      : selected.value !== null
        ? labelOf(selected.value)
        : '',
  );

  // While typing, the picked value stays readable as the placeholder.
  const shownPlaceholder = computed(() => {
    if (props.multiple) {
      return tokens.value.length > 0 ? undefined : props.placeholder;
    }

    return typesInField.value && selected.value !== null
      ? labelOf(selected.value)
      : props.placeholder;
  });

  const filterWidth = computed(
    () => `${(shownText.value || shownPlaceholder.value || '').length + 1}ch`,
  );

  const showsClear = computed(
    () => props.clearable && !isLocked.value && values.value.length > 0,
  );

  // ── The panel's place ──

  const { update } = useFloatingPosition(box, panel, isOpen, {
    placement: () => 'bottom-start',
    minAnchorWidth: () => true,
    maxHeight: () => PANEL_MAX_HEIGHT,
    hideDetached: true,
  });

  // ── Opening and closing ──

  // The panel scrolls the tree, and the tree hands back how to show a row
  // or put the focus on it, which it draws first if it is out of sight.
  const treeHost: TreeHost = { scroller: panel, focus: null, reveal: null };

  provide(TREE_HOST_KEY, treeHost);

  /** The rows the open panel shows, top to bottom; none while it loads. */
  const shownKeys = computed<Key[]>(() => {
    if (!isOpen.value || !hasTree.value) {
      return [];
    }

    const opened = new Set(expanded.value);
    const keys: Key[] = [];
    const walk = (nodes: TreeNode[]) => {
      for (const node of nodes) {
        keys.push(node.key);

        const children = opened.has(node.key) ? childrenOf(node) : undefined;

        if (children) {
          walk(children);
        }
      }
    };

    walk(filtered.value.nodes);

    return keys;
  });

  /** The first row shown, top to bottom, that `test` takes. */
  function firstShown(test: (node: TreeNode) => boolean): Key | undefined {
    return shownKeys.value.find((key) => {
      const node = index.value.get(key)?.node;

      return node !== undefined && test(node);
    });
  }

  // The rows change under the focus (new `data`, `loading`, a folder shut
  // by the pointer): the panel stays open, and the focus stays on its row
  // while it is shown, drawn anew or not. A row hidden in a folder hands
  // it to the folder; one taken out, to the next row shown, else the one
  // before; with none left, it goes to the field. Read before the rows are
  // redrawn, while the focus is still on the row about to go.
  let refocusing = false;

  watch(shownKeys, (rows, before) => {
    const active = document.activeElement;
    // Its key by the rows shown before: one taken out of the data is no
    // longer in the index.
    const text =
      isOpen.value && active && panel.value?.contains(active)
        ? active.closest<HTMLElement>('[role="treeitem"]')?.dataset.key
        : undefined;
    const at =
      text === undefined
        ? -1
        : before.findIndex((each) => String(each) === text);

    if (at < 0) {
      return;
    }

    const key = before[at]!;
    const shown = new Set(rows);
    const target = shown.has(key)
      ? key
      : index.value.has(key)
        ? ancestorsOf(key)
            .reverse()
            .find((each) => shown.has(each))
        : (before.slice(at + 1).find((each) => shown.has(each)) ??
          before
            .slice(0, at)
            .reverse()
            .find((each) => shown.has(each)));

    refocusing = true;
    void nextTick(() => {
      refocusing = false;

      if (!isOpen.value) {
        return;
      }

      const now = document.activeElement;
      const kept =
        !!now && !!panel.value?.contains(now) && keyOfRow(now) === target;

      if (target === undefined) {
        control.value?.focus();
      } else if (!kept) {
        treeHost.focus?.(target);
      }
    });
  });

  /**
   * The row the tree opens at: the first match while filtering, else the
   * first pick, as a select's list opens at its pick. None: the Tab stop.
   */
  function startRow(): Key | undefined {
    if (filterText.value !== '') {
      return firstShown(matches);
    }

    return picked.value.size > 0
      ? firstShown((node) => picked.value.has(node.key))
      : undefined;
  }

  /**
   * Once the panel is placed, as it takes its height then: the row is
   * scrolled into view in a panel that scrolls, not in one as tall as the
   * tree.
   */
  function atStartRow(show: (key?: Key) => void): void {
    void nextTick(() => update().then(() => show(startRow())));
  }

  /**
   * Puts the focus in the tree, on the row it opens at. A filter still
   * waiting for a pause in the typing is applied first: the focus goes to
   * a match of all that is typed, not to a row the filter then takes away.
   */
  function focusTree(): void {
    clearTimeout(settleTimer);
    settledQuery.value = query.value;
    atStartRow((key) => treeHost.focus?.(key));
  }

  function open(focus = false): void {
    if (isLocked.value) {
      return;
    }

    if (!isOpen.value) {
      query.value = '';
      // The picked nodes are in view: their folders open.
      const ancestors = values.value.flatMap(ancestorsOf);

      expanded.value = [...new Set([...expanded.value, ...ancestors])];
      isOpen.value = true;
      void nextTick(() => {
        panel.value?.setAttribute('data-placed', '');
      });

      // Opened with the focus left in the field: the pick is in view.
      if (!focus) {
        atStartRow((key) => treeHost.reveal?.(key));
      }
    }

    if (focus) {
      focusTree();
    }
  }

  function close(refocus = false): void {
    isOpen.value = false;
    query.value = '';
    tokenCursor.value = null;

    if (refocus) {
      control.value?.focus();
    }
  }

  // The panel is teleported, so it does not turn inert with a busy block
  // round the field (CLoading, a refreshing table): it closes instead.
  useCloseWhenBusy(
    box,
    () => isOpen.value,
    () => close(panel.value?.contains(document.activeElement) ?? false),
  );

  /** Back to the filter with the caret at the end, to go on typing. */
  function focusFilter(): void {
    const input = control.value as HTMLInputElement | null;

    input?.focus();
    void nextTick(() =>
      input?.setSelectionRange(input.value.length, input.value.length),
    );
  }

  function remove(key: Key): void {
    const node = index.value.get(key)?.node;

    announce(removedName(labelOf(key)));

    // Under `all` a folder's token takes what it holds with it; a key the
    // tree does not know, or a disabled one, just goes, as every one does
    // with `checkStrictly`.
    if (
      props.checkStrategy === 'all' &&
      !props.checkStrictly &&
      node &&
      !node.disabled
    ) {
      toggleCheck(key, false);
    } else {
      setModel(values.value.filter((item) => item !== key));
    }

    control.value?.focus();
  }

  function clear(): void {
    setModel(props.multiple ? [] : null);
    tokenCursor.value = null;
    emit('clear');
    control.value?.focus();
  }

  // ── The tree's events ──

  function onSelect(node: TreeNode): void {
    const folder = isFolder(node);

    if (props.multiple) {
      // A leaf's row checks it; a folder's opens and closes.
      if (!folder) {
        toggleCheck(node.key);
      }

      return;
    }

    if (props.leafOnly && folder) {
      return;
    }

    setModel(node.key);
    close(true);
  }

  // The row a checkbox was pressed on: the tree's own check is replaced by
  // one worked out on the whole tree, filtered out rows included.
  let pressedKey: Key | undefined;

  function keyOfRow(target: EventTarget | null): Key | undefined {
    const row = (target as HTMLElement | null)?.closest<HTMLElement>(
      '[role="treeitem"]',
    );
    const text = row?.dataset.key;

    return text === undefined ? undefined : byText.value.get(text);
  }

  function onPanelPointerDown(event: PointerEvent): void {
    pressedKey = keyOfRow(event.target);
  }

  function onTreeChecked(keys: Key[]): void {
    if (pressedKey !== undefined) {
      toggleCheck(pressedKey);
      pressedKey = undefined;
    } else {
      setModel(reduce(checkedSet(keys)));
    }
  }

  const treeChecked = computed(() =>
    props.multiple ? values.value : undefined,
  );

  // ── Keys ──

  /**
   * With `multiple`: Backspace on an empty filter takes the last token; ←
   * walks back into the tokens, where Backspace or Delete takes the one
   * under the cursor. True when the key was used.
   */
  function onTokenKey(event: KeyboardEvent): boolean {
    const count = tokens.value.length;
    const shownCount = shownTokens.value.length;
    const cursor = tokenCursor.value;

    if (cursor !== null) {
      const token = shownTokens.value[cursor];

      switch (event.key) {
        case 'ArrowLeft':
          moveTokenCursor(Math.max(0, cursor - 1));
          break;

        case 'ArrowRight':
          moveTokenCursor(cursor + 1 < shownCount ? cursor + 1 : null);
          break;

        case 'Backspace':

        case 'Delete': {
          if (token) {
            remove(token.key);
          }

          const shownAfter = Math.min(shownCount, count - 1);

          tokenCursor.value =
            shownAfter === 0
              ? null
              : event.key === 'Backspace'
                ? Math.max(0, cursor - 1)
                : Math.min(cursor, shownAfter - 1);
          break;
        }

        default:
          tokenCursor.value = null;

          return false;
      }

      event.preventDefault();

      return true;
    }

    const input = event.target as HTMLInputElement;
    const atStart =
      query.value === '' &&
      input.selectionStart === 0 &&
      input.selectionEnd === 0;

    if (!atStart || count === 0) {
      return false;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();

      const last = tokens.value[count - 1];

      if (last) {
        remove(last.key);
      }

      return true;
    }

    if (event.key === 'ArrowLeft' && shownCount > 0) {
      event.preventDefault();
      moveTokenCursor(shownCount - 1);

      return true;
    }

    return false;
  }

  function onKeydown(event: KeyboardEvent): void {
    // Enter and the arrows belong to an IME while a word is composed.
    if (isLocked.value || event.isComposing || event.keyCode === 229) {
      return;
    }

    if (props.multiple && onTokenKey(event)) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        open(true);
        break;

      case 'ArrowUp':
        if (isOpen.value && event.altKey) {
          event.preventDefault();
          close();
        }

        break;

      case 'Enter':
        if (!typesText.value || !isOpen.value) {
          event.preventDefault();
          open(true);
        } else {
          event.preventDefault();
          focusTree();
        }

        break;

      case ' ':
        // In a filter a space is text.
        if (!typesText.value) {
          event.preventDefault();
          open(true);
        }

        break;

      case 'Escape':
        if (isOpen.value) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }

        break;

      // The panel may sit in a popover's panel, whose own Tab must not close it.
      case 'Tab':
        if (isOpen.value) {
          event.stopPropagation();
          close();
        }

        break;

      default:
    }
  }

  // Keys on a row, before the tree reads them: Esc and Tab leave, ↑ on the
  // first row goes back to the field, typing goes to the filter, and with
  // `multiple` Enter and Space check the row.
  function onPanelKeydown(event: KeyboardEvent): void {
    const key = keyOfRow(event.target);

    if (key === undefined || event.isComposing) {
      return;
    }

    const plain = !event.altKey && !event.ctrlKey && !event.metaKey;
    const stop = () => {
      event.preventDefault();
      event.stopPropagation();
    };

    switch (event.key) {
      case 'Escape':
        stop();
        close(true);

        return;

      case 'Tab':
        // The focus goes back to the field and Tab moves on from there.
        event.stopPropagation();
        close(true);

        return;

      case 'ArrowUp':
        if (filtered.value.nodes[0]?.key === key) {
          stop();
          control.value?.focus();
        }

        return;

      case 'Enter':

      case ' ':
        if (props.multiple && plain) {
          stop();
          toggleCheck(key);
        }

        return;

      case 'Backspace':
        if (typesText.value) {
          stop();
          query.value = query.value.slice(0, -1);
          focusFilter();
        }

        return;

      default:
        if (typesText.value && plain && event.key.length === 1) {
          stop();
          query.value += event.key;
          focusFilter();
        }
    }
  }

  function onFilterInput(event: Event): void {
    // Closed, the field shows the pick: what is typed starts a new query
    // rather than editing its label.
    const replacesPick =
      !isOpen.value && !props.multiple && selected.value !== null;

    open();
    query.value =
      replacesPick && event instanceof InputEvent
        ? (event.data ?? '')
        : (event.target as HTMLInputElement).value;
  }

  // ── Pointer ──

  // A press on the box opens or closes the panel and keeps the focus in the
  // control; a press on the filter while it is open only moves the caret.
  function onBoxPointerDown(event: PointerEvent): void {
    const target = event.target as HTMLElement;

    if (isLocked.value || event.button !== 0 || target.closest('button')) {
      return;
    }

    if (typesInField.value && target === control.value) {
      return;
    }

    if (target !== control.value || !typesText.value) {
      event.preventDefault();
    }

    control.value?.focus();

    if (isOpen.value) {
      close();
    } else {
      open();
    }
  }

  function inside(node: Node | null): boolean {
    return (
      !!node && (!!box.value?.contains(node) || !!panel.value?.contains(node))
    );
  }

  // The panel is teleported, so the field around the box (a form item
  // checking on blur) sees the focus leave the box when it only goes into
  // the panel, and never sees it leave from the panel. The first is kept
  // from it; the second is told to it from the box.
  function onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;

    if (next && panel.value?.contains(next)) {
      event.stopPropagation();
    } else if (!inside(next)) {
      close();
    }
  }

  function onPanelFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;

    // A row taken out with the focus on it (Chromium says so, WebKit does
    // not): the focus is put back in a moment, the panel stays.
    if (inside(next) || (refocusing && next === null)) {
      return;
    }

    close();
    box.value?.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: next }),
    );
  }

  defineExpose({
    /** Moves the focus into the select. */
    focus: () => control.value?.focus(),
  });
</script>

<template>
  <div
    v-bind="$attrs"
    ref="box"
    class="c-tree-select"
    :class="[
      `c-tree-select--${size}`,
      {
        'c-tree-select--open': isOpen,
        'c-tree-select--invalid': isInvalid,
        'c-tree-select--disabled': isDisabled,
        'c-tree-select--clearable': showsClear,
        'c-tree-select--multiple': multiple,
        'c-tree-select--one-line': multiple && maxTagCount !== undefined,
      },
    ]"
    @pointerdown="onBoxPointerDown"
    @focusout="onFocusOut"
  >
    <div
      v-if="multiple"
      class="c-tree-select__tokens"
    >
      <FieldToken
        v-for="(token, at) in shownTokens"
        :key="token.key"
        :cursor="at === tokenCursor"
        :removable="!isLocked"
        :remove-label="removeName(token.label)"
        :disabled="isDisabled"
        :shrink="maxTagCount !== undefined"
        @remove="remove(token.key)"
        >{{ token.label }}</FieldToken
      >
      <span
        class="c-visually-hidden"
        role="status"
        >{{ said }}</span
      >

      <CTooltip
        v-if="hiddenCount > 0"
        :content="hiddenLabels"
        :keyboard="false"
      >
        <span class="c-tree-select__more">
          <slot
            name="more"
            :count="hiddenCount"
            >{{ locale.select.more(hiddenCount) }}</slot
          >
        </span>
      </CTooltip>

      <input
        :id="fieldId"
        ref="control"
        class="c-tree-select__control c-tree-select__filter"
        type="text"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        aria-haspopup="tree"
        :aria-expanded="isOpen"
        :aria-controls="isOpen && hasTree ? treeId : undefined"
        :aria-invalid="isInvalid || undefined"
        :aria-required="fieldRequired || undefined"
        :aria-describedby="fieldDescribedBy"
        :aria-label="fieldLabelled ? undefined : ariaLabel"
        :value="shownText"
        :placeholder="shownPlaceholder"
        :disabled="isDisabled"
        :readonly="isReadonly || undefined"
        :aria-readonly="isReadonly || undefined"
        :style="{ width: filterWidth }"
        @input="onFilterInput"
        @keydown="onKeydown"
      />
    </div>

    <input
      v-else-if="typesText"
      :id="fieldId"
      ref="control"
      class="c-tree-select__control c-tree-select__filter"
      type="text"
      role="combobox"
      autocomplete="off"
      aria-autocomplete="list"
      aria-haspopup="tree"
      :aria-expanded="isOpen"
      :aria-controls="isOpen && hasTree ? treeId : undefined"
      :aria-invalid="isInvalid || undefined"
      :aria-required="fieldRequired || undefined"
      :aria-describedby="fieldDescribedBy"
      :aria-label="fieldLabelled ? undefined : ariaLabel"
      :value="shownText"
      :placeholder="shownPlaceholder"
      :disabled="isDisabled"
      :readonly="isReadonly || undefined"
      :aria-readonly="isReadonly || undefined"
      @input="onFilterInput"
      @keydown="onKeydown"
    />

    <div
      v-else
      :id="fieldId"
      ref="control"
      class="c-tree-select__control c-tree-select__value"
      role="combobox"
      aria-haspopup="tree"
      :tabindex="isDisabled ? undefined : 0"
      :aria-expanded="isOpen"
      :aria-controls="isOpen && hasTree ? treeId : undefined"
      :aria-invalid="isInvalid || undefined"
      :aria-required="fieldRequired || undefined"
      :aria-disabled="isDisabled || undefined"
      :aria-readonly="isReadonly || undefined"
      :aria-describedby="fieldDescribedBy"
      :aria-labelledby="fieldId ? fieldLabelId : undefined"
      :aria-label="fieldLabelled ? undefined : ariaLabel"
      @keydown="onKeydown"
    >
      <span
        v-if="selected !== null"
        class="c-tree-select__text"
        >{{ labelOf(selected) }}</span
      >
      <span
        v-else
        class="c-tree-select__text c-tree-select__placeholder"
        >{{ placeholder }}</span
      >
    </div>

    <span
      v-if="loading"
      class="c-tree-select__slot"
    >
      <CSpinner
        class="c-tree-select__spinner"
        size="inherit"
      />
    </span>

    <template v-else>
      <span
        class="c-tree-select__slot c-tree-select__chevron"
        aria-hidden="true"
      >
        <CIcon name="chevron-down" />
      </span>

      <button
        v-if="showsClear"
        type="button"
        class="c-tree-select__slot c-tree-select__clear"
        :aria-label="clearName"
        @click="clear"
      >
        <CIcon name="x" />
      </button>
    </template>
  </div>

  <Teleport
    :to="overlayTarget"
    defer
  >
    <div
      v-if="isOpen"
      ref="panel"
      class="c-tree-select__panel"
      :aria-busy="loading || undefined"
      @pointerdown.capture="onPanelPointerDown"
      @pointerdown.prevent
      @keydown.capture="onPanelKeydown"
      @focusout="onPanelFocusOut"
    >
      <div
        v-if="loading"
        class="c-tree-select__note"
      >
        <CSpinner size="sm" />
        <slot name="loading">{{ loadingWord }}…</slot>
      </div>

      <CTree
        v-else-if="hasTree"
        :id="treeId"
        v-model:expanded-keys="expanded"
        :aria-labelledby="fieldId ? fieldLabelId : undefined"
        :aria-label="fieldLabelled ? undefined : ariaLabel"
        :data="filtered.nodes"
        :selectable="true"
        :selected-key="multiple ? null : selected"
        :checkable="multiple"
        :checked-keys="treeChecked"
        :check-state-of="multiple ? checkStateOf : undefined"
        :on-load="onLoad ? load : undefined"
        :loading-label="loadingWord"
        :virtual-scroll="virtualScroll"
        @select="onSelect"
        @update:checked-keys="onTreeChecked"
      >
        <template #label="{ node }">
          <MatchText
            :text="node.label"
            :search="filterText"
          />
        </template>

        <template
          v-if="$slots.suffix"
          #suffix="{ node }"
        >
          <slot
            name="suffix"
            :node="node as TreeNode<K, D>"
          />
        </template>
      </CTree>

      <!-- Outside the tree, as a select's; a polite status, so a screen
           reader hears it as the typing narrows the tree to nothing. -->
      <div
        class="c-tree-select__note c-tree-select__note--empty"
        role="status"
      >
        <slot
          v-if="!loading && !hasTree"
          name="empty"
          :search="query.trim()"
        >
          <CResult
            size="xs"
            icon="search"
            :title="
              query.trim()
                ? locale.select.noMatch(query.trim())
                : locale.select.noOptions
            "
          />
        </slot>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
  /* The box is the select's, token for token: a tree select must not read
     as a different kind of field. */
  .c-tree-select {
    --_h: var(--d-input-h);
    --_px: var(--d-input-px);
    --icon-size: var(--inp-affix-icon);

    display: flex;
    box-sizing: border-box;
    gap: var(--inp-affix-inset);
    align-items: center;
    min-width: 0;
    height: var(--_h);
    padding: 0 var(--_px);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--inp-fg);
    cursor: pointer;
    background: var(--inp-bg);
    border: var(--inp-border-width) solid var(--inp-border);
    border-radius: var(--inp-radius);
    transition:
      border-color var(--dur-base) var(--ease-precise),
      background-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise);
  }

  .c-tree-select:hover {
    background: var(--inp-bg-hover);
    border-color: var(--inp-border-hover);
  }

  .c-tree-select:focus-within,
  .c-tree-select--open {
    background: var(--inp-bg-focus);
    border-color: var(--inp-border-focus);
    box-shadow: var(--ring-out);
  }

  .c-tree-select--invalid,
  .c-tree-select--invalid:hover,
  .c-tree-select--invalid:focus-within {
    border-color: var(--inp-border-error);
    border-style: var(--inp-error-border-style);
    border-width: var(--inp-error-border-width);
  }

  .c-tree-select--invalid:focus-within {
    box-shadow: var(--ring-out-error);
  }

  .c-tree-select--disabled,
  .c-tree-select--disabled:hover {
    color: var(--inp-fg-disabled);
    cursor: not-allowed;
    background: var(--inp-bg-disabled);
    border-color: var(--inp-border);
    border-style: var(--inp-disabled-border-style);
    box-shadow: none;
  }

  .c-tree-select--sm {
    --_h: var(--inp-h-sm);
    --_px: var(--inp-px-sm);

    font-size: var(--inp-font-sm);
  }

  .c-tree-select--lg {
    --_h: var(--inp-h-lg);
    --_px: var(--inp-px-lg);

    font-size: var(--inp-font-lg);
  }

  .c-tree-select--touch {
    --_h: var(--inp-h-touch);
    --_px: var(--inp-px-lg);
  }

  .c-tree-select__control {
    flex: 1;
    align-self: stretch;
    min-width: 0;
    margin: 0;
    padding: 0;
    font: inherit;
    color: inherit;
    cursor: inherit;
    background: transparent;
    border: none;
    outline: none;
  }

  /* Several values: the tokens and the filter wrap, and the box grows. */
  .c-tree-select--multiple {
    height: auto;
    min-height: var(--_h);
  }

  .c-tree-select__tokens {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    gap: var(--select-token-gap);
    align-items: center;
    align-self: stretch;
    min-width: 0;
    padding: var(--select-token-gap) 0;
  }

  .c-tree-select--one-line .c-tree-select__tokens {
    flex-wrap: nowrap;
  }

  /* As tall as a token, so the box keeps the input's height in every theme. */
  .c-tree-select__tokens .c-tree-select__filter {
    flex: 1 0 auto;
    max-width: 100%;
    height: var(--select-token-h);
    align-self: center;
  }

  /* The text typed after the tags stands a little apart from them. */
  .c-tree-select__tokens .c-tree-select__filter:not(:first-child) {
    margin-left: calc(var(--select-token-text-gap) - var(--select-token-gap));
  }

  .c-tree-select--one-line .c-tree-select__tokens .c-tree-select__filter {
    flex: 1 1 0;
    min-width: 4ch;
  }

  .c-tree-select__more {
    flex: none;
    font-size: var(--d-tag-fs);
    color: var(--inp-placeholder-fg);
  }

  .c-tree-select__value {
    display: flex;
    align-items: center;
  }

  .c-tree-select__filter::placeholder {
    color: var(--inp-placeholder-fg);
    opacity: 1;
  }

  .c-tree-select--open .c-tree-select__filter::placeholder {
    color: var(--inp-fg);
    opacity: 0.6;
  }

  .c-tree-select--open .c-tree-select__filter {
    cursor: text;
  }

  .c-tree-select__text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .c-tree-select__placeholder {
    color: var(--inp-placeholder-fg);
  }

  /* One slot at the end holds one control at a time: the chevron, the clear
     button over it, or the spinner. */
  .c-tree-select__slot {
    display: flex;
    flex: none;
    align-items: center;
    align-self: stretch;
    justify-content: center;
    min-width: var(--inp-affix-min);
    margin-right: calc(var(--inp-affix-inset) - var(--_px));
    color: var(--inp-affix-fg);
  }

  .c-tree-select__chevron :deep(svg) {
    transition: transform var(--dur-base) var(--ease-out-soft);
  }

  .c-tree-select--open .c-tree-select__chevron :deep(svg) {
    transform: rotate(180deg);
  }

  .c-tree-select__clear {
    display: none;
    padding: 0;
    cursor: pointer;
    background: none;
    border: none;
    border-radius: var(--radius-sm);
    transition:
      color 120ms,
      transform 120ms;
  }

  .c-tree-select--clearable:hover .c-tree-select__chevron,
  .c-tree-select--clearable:focus-within .c-tree-select__chevron {
    display: none;
  }

  .c-tree-select--clearable:hover .c-tree-select__clear,
  .c-tree-select--clearable:focus-within .c-tree-select__clear {
    display: flex;
  }

  @media (hover: none) {
    .c-tree-select--clearable .c-tree-select__chevron {
      display: none;
    }

    .c-tree-select--clearable .c-tree-select__clear {
      display: flex;
    }
  }

  .c-tree-select--touch .c-tree-select__slot {
    min-width: var(--inp-affix-min-touch);
  }

  .c-tree-select__clear:hover {
    color: var(--inp-affix-fg-hover);
  }

  .c-tree-select__clear:active {
    transform: scale(0.88);
  }

  .c-tree-select__clear:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
  }

  .c-tree-select__spinner {
    font-size: var(--inp-affix-icon);
  }

  /* The panel: the dropdown's frame, teleported to the overlay layer. */
  .c-tree-select__panel {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--dropdown-z);
    box-sizing: border-box;
    max-width: calc(100vw - 2 * var(--dropdown-edge));
    padding: var(--dropdown-pad);
    overflow-y: auto;
    overscroll-behavior: contain;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.35;
    background: var(--dropdown-bg);
    border: var(--dropdown-border);
    border-radius: var(--dropdown-radius);
    box-shadow: var(--dropdown-shadow);
  }

  /* Until the first position is computed it would flash at the corner.
     Transparent, not hidden: the focus goes in at that moment, and
     focus() skips a hidden element. */
  .c-tree-select__panel:not([data-placed]) {
    opacity: 0;
  }

  .c-tree-select__note {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    padding: var(--space-3) var(--d-input-px);
    color: var(--dropdown-meta-fg);
  }

  /* An empty tree: the result brings its own room. */
  .c-tree-select__note--empty {
    display: block;
    padding: 0;
  }

  @media (forced-colors: active) {
    .c-tree-select:focus-within {
      outline: var(--focus-ring-width) solid Highlight;
    }
  }
</style>
