<script setup lang="ts">
  import { inject } from 'vue';
  import type { TreeNode } from '../../types/tree';
  import CCheckbox from '../CCheckbox/CCheckbox.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';
  import { TREE_KEY } from './context';

  // One row of the tree, and inside an open folder the rows it holds (not
  // with `flat`). A row of its own, so a move of the focus or the selection
  // draws the two rows it changes, not all of them.
  defineProps<{
    node: TreeNode;
    level: number;
    /** The row's position among its siblings, counted from 1. `siblings` is how many there are. */
    position: number;
    siblings: number;
    /** Renders the row alone; its children are rendered as separate rows after it. */
    flat?: boolean;
  }>();

  const tree = inject(TREE_KEY)!;

  function ariaChecked(node: TreeNode): 'true' | 'false' | 'mixed' | undefined {
    if (!tree.checkable.value) {
      return undefined;
    }

    const state = tree.checkState(node);

    return state === 'on' ? 'true' : state === 'mixed' ? 'mixed' : 'false';
  }
</script>

<template>
  <li
    class="c-tree__item"
    role="treeitem"
    :data-key="String(node.key)"
    :aria-level="level"
    :aria-setsize="siblings"
    :aria-posinset="position"
    :aria-expanded="tree.isFolder(node) ? tree.isOpen(node.key) : undefined"
    :aria-selected="
      tree.selectable.value ? tree.isSelected(node.key) : undefined
    "
    :aria-checked="ariaChecked(node)"
    :aria-disabled="node.disabled || undefined"
    :aria-busy="tree.isLoading(node.key) || undefined"
    :tabindex="tree.hasStop(node.key) ? 0 : -1"
    @focus.self="tree.onFocus(node.key)"
  >
    <div
      class="c-tree__row"
      :class="{
        'c-tree__row--selected': tree.isSelected(node.key),
        'c-tree__row--disabled': node.disabled,
      }"
      :style="{ '--c-tree-level': level - 1 }"
      @click="tree.onRowClick(node)"
    >
      <span
        class="c-tree__chevron"
        :class="{ 'c-tree__chevron--open': tree.isOpen(node.key) }"
        @click.stop="tree.onChevronClick(node)"
      >
        <CSpinner
          v-if="tree.isLoading(node.key)"
          size="inherit"
          :aria-label="tree.loadingLabel.value"
        />
        <CIcon
          v-else-if="tree.isFolder(node)"
          name="chevron-right"
          size="inherit"
        />
      </span>

      <!-- The wrapper takes a click: it checks the row, keeps it from
           opening or selecting the row, and cancels the box's own click,
           so the focus stays on the row, not on the hidden box. A change
           made to the box without a click still checks the row. -->
      <span
        v-if="tree.checkable.value"
        class="c-tree__check"
        @mousedown.prevent
        @click.prevent.stop="tree.onCheckClick(node)"
      >
        <CCheckbox
          :model-value="tree.checkState(node) === 'on'"
          :indeterminate="tree.checkState(node) === 'mixed'"
          :disabled="node.disabled"
          tabindex="-1"
          aria-hidden="true"
          @update:model-value="tree.onCheck(node)"
        />
      </span>

      <CIcon
        v-if="tree.showIcon.value"
        class="c-tree__icon"
        :name="node.icon ?? (tree.isFolder(node) ? 'folder' : 'file')"
        size="inherit"
      />

      <span
        class="c-tree__label"
        :title="node.label"
      >
        <component
          :is="tree.slots.label"
          v-if="tree.slots.label"
          :node="node"
        />
        <template v-else>{{ node.label }}</template>
      </span>

      <span
        v-if="node.suffix || tree.slots.suffix"
        class="c-tree__meta"
      >
        <component
          :is="tree.slots.suffix"
          v-if="tree.slots.suffix"
          :node="node"
        />
        <template v-else>{{ node.suffix }}</template>
      </span>
    </div>

    <CCollapseTransition
      v-if="tree.isFolder(node) && !flat"
      :show="tree.isOpen(node.key) && !!tree.childrenOf(node)?.length"
    >
      <ul
        class="c-tree__group"
        role="group"
      >
        <TreeRow
          v-for="(child, index) in tree.childrenOf(node) ?? []"
          :key="child.key"
          :node="child"
          :level="level + 1"
          :position="index + 1"
          :siblings="tree.childrenOf(node)?.length ?? 0"
        />
      </ul>
    </CCollapseTransition>
  </li>
</template>

<style scoped>
  .c-tree__item {
    margin: 0;
    outline: none;
  }

  .c-tree__group {
    padding: 0;
    margin: 0;
    list-style: none;
  }

  /* A row as the sidebar's: the same hover, pressed and selected, 16px in
     per level. The item holds the focus; the ring is drawn on its row. */
  .c-tree__row {
    display: flex;
    gap: var(--tree-gap);
    align-items: center;
    box-sizing: border-box;
    min-width: 0;
    height: var(--tree-row-h);
    padding: 0 var(--tree-pad-x) 0
      calc(var(--tree-pad-x) + var(--c-tree-level) * var(--tree-indent));
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--tree-fg);
    cursor: pointer;
    user-select: none;
    /* Room for the keyboard's cursor rule, as a select's row. */
    border-left: var(--bw-base) solid transparent;
    border-radius: var(--tree-radius);
    transition:
      background-color var(--tree-motion),
      color var(--tree-motion);
  }

  .c-tree__row:hover {
    color: var(--tree-fg-hover);
    background: var(--tree-bg-hover);
    outline: var(--tree-outline-hover);
    outline-offset: calc(-1 * var(--bw-base));
  }

  .c-tree__row:active {
    color: var(--tree-fg-press, var(--tree-fg-hover));
    background: var(--tree-bg-press);
    outline: 0;
  }

  .c-tree__row--selected,
  .c-tree__row--selected:hover {
    font-weight: var(--tree-weight-selected);
    color: var(--tree-fg-selected);
    background: var(--tree-bg-selected);
    outline: 0;
  }

  /* The keyboard's cursor, drawn as a select's, the palette's and a
     menu's: the lit row and a rule in the accent at its left. */
  .c-tree__item:focus-visible > .c-tree__row {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    color: var(--tree-cursor-fg);
    background: var(--tree-cursor-bg);
    border-left-color: var(--tree-cursor-rule);
  }

  .c-tree__item:focus-visible > .c-tree__row--selected {
    color: var(--tree-fg-selected);
    background: var(--tree-bg-selected);
    border-left-color: var(--tree-rule-selected);
  }

  .c-tree__row--disabled,
  .c-tree__row--disabled:hover {
    color: var(--tree-fg-disabled);
    cursor: not-allowed;
    background: transparent;
    outline: 0;
  }

  .c-tree__chevron {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--tree-chevron);
    height: var(--tree-chevron);
    font-size: var(--tree-chevron);
    color: var(--tree-chevron-fg);
    transition: transform var(--tree-chevron-motion);
  }

  .c-tree__chevron--open {
    transform: rotate(90deg);
  }

  .c-tree__icon {
    flex: none;
    font-size: var(--tree-icon);
    color: var(--tree-icon-fg);
  }

  .c-tree__row:not(.c-tree__row--selected, .c-tree__row--disabled):hover
    .c-tree__icon,
  .c-tree__row:not(.c-tree__row--selected, .c-tree__row--disabled):hover
    .c-tree__chevron {
    color: var(--tree-icon-fg-hover, var(--tree-icon-fg));
  }

  .c-tree__row--selected .c-tree__icon {
    color: var(--tree-icon-fg-selected);
  }

  .c-tree__row--selected .c-tree__chevron,
  .c-tree__row--selected .c-tree__meta {
    color: var(--tree-aux-fg-selected, var(--tree-meta-fg));
  }

  .c-tree__row--disabled .c-tree__icon,
  .c-tree__row--disabled .c-tree__chevron,
  .c-tree__row--disabled .c-tree__meta {
    color: inherit;
  }

  .c-tree__check {
    display: inline-flex;
    flex: none;
  }

  /* On the selected fill (yellow in HC) the box takes colours that show. */
  .c-tree__row--selected .c-tree__check {
    --choice-border: var(--tree-check-border-selected);
    --choice-on-bg: var(--tree-check-on-selected);
    --choice-on-border: var(--tree-check-on-selected);
    --choice-mark: var(--tree-check-mark-selected);
  }

  .c-tree__label {
    flex: 1 0 min(6em, 50%);
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* The meta gives way before the name does: deep in a narrow tree. */
  .c-tree__meta {
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: var(--font-mono);
    font-size: var(--d-text-meta);
    font-weight: 400;
    color: var(--tree-meta-fg);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .c-tree__row,
    .c-tree__chevron {
      transition: none;
    }
  }

  /* Pressed: the meta takes the row's pressed ink (black on HC's yellow). */
  .c-tree__row:active .c-tree__meta {
    color: var(--tree-fg-press, var(--tree-meta-fg));
  }

  /* Forced colours drop the ring's shadow and the selected ground: an
     outline for the focus, the highlight for the selection. The rule at a
     row's left is the cursor's: the transparent one of every other row
     would be drawn in the text's colour. */
  @media (forced-colors: active) {
    .c-tree__row {
      border-left-color: Canvas;
    }

    .c-tree__item:focus-visible > .c-tree__row {
      border-left-color: Highlight;
      outline: var(--focus-ring-width) solid Highlight;
      outline-offset: calc(-1 * var(--focus-ring-width));
    }

    /* Adjusted by hand: the system would put a Canvas plate behind the
       text, which hides it on the highlight. */
    .c-tree__row--selected,
    .c-tree__row--selected:hover,
    .c-tree__item:focus-visible > .c-tree__row--selected {
      color: HighlightText;
      background: Highlight;
      border-left-color: Highlight;
      forced-color-adjust: none;
    }

    /* The focus on the selection: a frame in the highlight's text colour,
       inset so the highlight shows round it on any ground. */
    .c-tree__item:focus-visible > .c-tree__row--selected {
      outline-color: HighlightText;
      outline-offset: calc(
        -1 * (var(--focus-ring-width) + var(--focus-ring-offset))
      );
    }

    /* An icon with a colour of its own keeps it, a theme's, which can
       vanish on the system's ground: it takes the text's, hovered too. */
    .c-tree__icon,
    .c-tree__row:not(.c-tree__row--selected, .c-tree__row--disabled):hover
      .c-tree__icon {
      color: CanvasText;
    }

    .c-tree__row--selected .c-tree__icon,
    .c-tree__row--selected .c-tree__chevron,
    .c-tree__row--selected .c-tree__meta {
      color: HighlightText;
    }

    .c-tree__row--selected .c-tree__check {
      --choice-border: HighlightText;
    }
  }
</style>
