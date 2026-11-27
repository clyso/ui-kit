<script setup lang="ts">
  import {
    computed,
    onActivated,
    onBeforeUnmount,
    onDeactivated,
    onMounted,
  } from 'vue';
  import type { ShortcutGroup } from '../../types/shortcut';
  import CKbd from '../CKbd/CKbd.vue';
  import CModal from '../CModal/CModal.vue';
  import CText from '../CText/CText.vue';
  import { isPageHeld } from '../../helpers/overlay';
  import { shortcutsInEnglish } from './labels';

  interface Props {
    /**
     * The shortcuts, a column per group. Build them from the same table that
     * binds the keys (the routes, the page's actions), so the list cannot
     * drift from what the keys do.
     */
    groups: ShortcutGroup[];

    /** The heading. */
    title?: string;

    /** One line under it: the scope the list is for ("Cluster detail"). */
    description?: string;

    /** A line in the foot: a hint about the keys ("Sequences time out after 1.2 s"). */
    note?: string;

    /** How the count in the foot reads ("17 shortcuts"). */
    countText?: (count: number) => string;

    /**
     * `?` opens it from anywhere but a text field, as on GitHub, Gmail and
     * Linear. Off when the app binds the key itself.
     */
    hotkey?: boolean;

    /** The word between the steps of a sequence ("g then c"). */
    thenText?: string;

    /** Accessible name of the close button. */
    closeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: 'Keyboard shortcuts',
    description: undefined,
    note: undefined,
    countText: shortcutsInEnglish,
    hotkey: true,
    thenText: 'then',
    closeLabel: 'Close',
  });

  /** Open or closed: `v-model:show`. */
  const show = defineModel<boolean>('show', { default: false });

  const count = computed(() =>
    props.groups.reduce((sum, group) => sum + group.children.length, 0),
  );

  // Typing a question mark in a field is typing, not asking for help; a
  // menu or a list open has the keys too. The first element of the path,
  // as a field inside a web component is hidden behind its host.
  const BUSY =
    'input, textarea, select, [role="textbox"], [role="searchbox"], [role="combobox"], [role="spinbutton"], [role="menu"], [role="listbox"], [role="dialog"]';

  function isBusy(event: KeyboardEvent): boolean {
    const el = (event.composedPath?.()[0] ??
      event.target) as HTMLElement | null;

    return Boolean(el?.isContentEditable || el?.closest?.(BUSY));
  }

  function onKeydown(event: KeyboardEvent): void {
    // AltGr reports Ctrl and Alt both: a layout with ? on it still opens.
    const altGraph = event.getModifierState?.('AltGraph');

    if (
      !props.hotkey ||
      show.value ||
      event.key !== '?' ||
      event.metaKey ||
      (!altGraph && (event.ctrlKey || event.altKey)) ||
      event.defaultPrevented ||
      event.isComposing ||
      isBusy(event) ||
      // Another dialog, or a popover's panel, has the page: it keeps it.
      isPageHeld()
    ) {
      return;
    }

    event.preventDefault();
    show.value = true;
  }

  // A page kept by `<KeepAlive>` and left is deactivated, not unmounted:
  // its overlay stops answering until the page is shown again.
  const listen = () => window.addEventListener('keydown', onKeydown);
  const stop = () => window.removeEventListener('keydown', onKeydown);

  onMounted(listen);
  onActivated(() => {
    stop();
    listen();
  });
  onDeactivated(stop);
  onBeforeUnmount(stop);
</script>

<template>
  <CModal
    v-model:show="show"
    :title="title"
    :description="description"
    :close-label="closeLabel"
    width="var(--shortcuts-w)"
  >
    <div class="c-shortcuts__groups">
      <section
        v-for="(group, g) in groups"
        :key="g"
        class="c-shortcuts__group"
      >
        <h3 class="c-shortcuts__group-title">
          <CText eyebrow>{{ group.label }}</CText>
        </h3>
        <dl class="c-shortcuts__list">
          <div
            v-for="(item, i) in group.children"
            :key="i"
            class="c-shortcuts__row"
          >
            <dt class="c-shortcuts__label">{{ item.label }}</dt>
            <dd class="c-shortcuts__keys">
              <CKbd
                :keys="item.keys"
                :aria-label="item.keysLabel"
                :then-text="thenText"
              />
            </dd>
          </div>
        </dl>
      </section>
    </div>

    <template #footer>
      <div class="c-shortcuts__foot">
        <span>{{ note }}</span>
        <span>{{ countText(count) }}</span>
      </div>
    </template>
  </CModal>
</template>

<style scoped>
  /* Columns of groups with a rule between, as many as the width holds: a
     group is never split across two. */
  .c-shortcuts__groups {
    column-width: 220px;
    column-gap: var(--space-8);
    column-rule: var(--shortcuts-rule);
  }

  .c-shortcuts__group {
    break-inside: avoid;
    padding-bottom: var(--space-4);
  }

  /* A heading that reads as a CText eyebrow, in the theme's colour. */
  .c-shortcuts__group-title {
    --text-eyebrow-fg: var(--shortcuts-group-fg);

    margin: 0 0 var(--space-2);
    font-size: var(--text-eyebrow-size);
  }

  .c-shortcuts__list {
    margin: 0;
  }

  /* A long sequence drops under its label rather than squeezing it. */
  .c-shortcuts__row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
    justify-content: space-between;
    padding: 6px 0;
  }

  .c-shortcuts__label {
    flex: 1 1 12ch;
    min-width: 0;
    overflow-wrap: anywhere;
    font-size: var(--d-text-sm);
    color: var(--shortcuts-label-fg);
  }

  .c-shortcuts__keys {
    flex: none;
    margin: 0 0 0 auto;
  }

  .c-shortcuts__foot {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    justify-content: space-between;
    font-size: var(--d-text-meta);
    color: var(--shortcuts-note-fg);
  }
</style>
