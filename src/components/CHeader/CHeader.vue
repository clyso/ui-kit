<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, useId, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLayout } from '../../composables/useLayout';
  import { useViewport } from '../../composables/useViewport';
  import { isOnToast } from '../../helpers/overlay';
  import { useLocale } from '../../i18n/useLocale';
  import CButton from '../CButton/CButton.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import OverlayLayer from '../CPopover/OverlayLayer';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * A plainer bar for pages where the user is not signed in (sign-in,
     * first start): it is taller and has no menu button. Put only the brand
     * and what the page needs, such as a language switch, in it.
     */
    minimal?: boolean;

    /**
     * The name a screen reader announces for the menu button, which opens
     * the menu drawer on a phone. If you leave it out, the locale's text is
     * used ("Open menu" in English).
     */
    menuLabel?: string;

    /**
     * The name a screen reader announces for the ⋮ button that opens the
     * `sheet` on a phone. If you leave it out, the locale's text is used
     * ("More" in English).
     */
    moreLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    minimal: false,
    menuLabel: undefined,
    moreLabel: undefined,
  });

  const locale = useLocale();

  defineSlots<{
    /** The brand at the start of the bar, usually a `CLogo`. */
    brand?: () => unknown;
    /** Content right after the brand. `mobile` is `true` on a phone. */
    start?: (props: { mobile: boolean }) => unknown;
    /**
     * Content at the end of the bar: switches, buttons, the account menu.
     * `mobile` is `true` on a phone, so the app can show there only what
     * fits. A ghost button with text there has the side padding of an
     * icon-only one, so icons and words stand evenly apart.
     */
    end?: (props: { mobile: boolean }) => unknown;
    /**
     * Phone only: what does not fit in the bar. When this slot is given, a
     * ⋮ button at the end of the bar opens it as a panel under the bar.
     * Call `close` to close the panel.
     */
    sheet?: (props: { close: () => void }) => unknown;
  }>();

  const layout = useLayout();
  const viewport = useViewport();
  const sheetId = useId();

  const isMobile = computed(
    () => layout?.isMobile.value ?? viewport.isMobile.value,
  );
  const showsMenuButton = computed(
    () => isMobile.value && (layout?.hasSidebar.value ?? false),
  );
  const isMenuShown = computed(() => layout?.isSidebarOpen.value ?? false);

  const words = computed(() => ({
    menu: props.menuLabel ?? locale.value.header.menu,
    more: props.moreLabel ?? locale.value.header.more,
  }));

  function toggleMenu(): void {
    layout?.toggleSidebar();
  }

  const sheetOpen = ref(false);
  const root = ref<HTMLElement | null>(null);

  function closeSheet(): void {
    sheetOpen.value = false;
  }

  function onDocumentKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing) {
      return;
    }

    if (event.key === 'Escape') {
      closeSheet();
    }
  }

  function onDocumentPointer(event: PointerEvent): void {
    if (
      !root.value?.contains(event.target as Node) &&
      !isOnToast(event.target)
    ) {
      closeSheet();
    }
  }

  function stopListening(): void {
    document.removeEventListener('keydown', onDocumentKeydown);
    document.removeEventListener('pointerdown', onDocumentPointer);
  }

  watch(sheetOpen, (open) => {
    layout?.setHeaderSheet?.(open);

    if (open) {
      document.addEventListener('keydown', onDocumentKeydown);
      document.addEventListener('pointerdown', onDocumentPointer);
    } else {
      stopListening();
    }
  });

  watch(isMobile, (mobile) => {
    if (!mobile) {
      closeSheet();
    }
  });

  onBeforeUnmount(() => {
    stopListening();
    layout?.setHeaderSheet?.(false);
  });
</script>

<template>
  <div
    ref="root"
    class="c-header-wrap"
  >
    <header
      class="c-header"
      :class="{
        'c-header--mobile': isMobile,
        'c-header--minimal': minimal,
      }"
    >
      <CButton
        v-if="showsMenuButton && !minimal"
        class="c-header__menu"
        variant="ghost"
        icon="menu"
        :label="words.menu"
        :aria-expanded="isMenuShown"
        @click="toggleMenu"
      />

      <div
        v-if="$slots.brand || $slots.start"
        class="c-header__start"
      >
        <slot name="brand"></slot>
        <slot
          name="start"
          :mobile="isMobile"
        ></slot>
      </div>

      <div
        v-if="$slots.end || (isMobile && $slots.sheet)"
        class="c-header__end"
      >
        <slot
          name="end"
          :mobile="isMobile"
        ></slot>

        <CButton
          v-if="isMobile && $slots.sheet"
          variant="ghost"
          icon="more-vertical"
          :label="words.more"
          :aria-expanded="sheetOpen"
          :aria-controls="sheetId"
          @click="sheetOpen = !sheetOpen"
        />
      </div>
    </header>

    <CCollapseTransition
      v-if="isMobile && $slots.sheet"
      :id="sheetId"
      :show="sheetOpen"
      class="c-header__sheet"
    >
      <!-- A popover or a list opened in the sheet opens into it, so a press
           in its panel is not one outside that closes the sheet. -->
      <OverlayLayer :id="sheetId">
        <slot
          name="sheet"
          :close="closeSheet"
        ></slot>
      </OverlayLayer>
    </CCollapseTransition>
  </div>
</template>

<style scoped>
  .c-header-wrap {
    position: relative;
  }

  .c-header {
    display: flex;
    box-sizing: border-box;
    gap: var(--header-gap);
    align-items: center;
    width: 100%;
    min-width: 0;
    height: var(--header-h);
    padding: 0 var(--header-pad-x);
  }

  .c-header__start {
    display: flex;
    gap: var(--header-start-gap);
    align-items: center;
    min-width: 0;
  }

  .c-header__end {
    --btn-ghost-pad-md: var(--header-end-ghost-pad);
    --btn-ghost-pad-sm: var(--header-end-ghost-pad-sm);

    display: flex;
    gap: var(--header-end-gap);
    align-items: center;
    min-width: 0;
    margin-left: auto;
  }

  .c-header--minimal {
    height: var(--header-minimal-h);
  }

  .c-header--mobile {
    gap: var(--header-mobile-gap);
    padding: var(--header-mobile-pad);
  }

  .c-header--mobile .c-header__start {
    gap: var(--header-mobile-gap);
  }

  /* With no menu button the brand would touch the edge. */
  .c-header--mobile:not(:has(.c-header__menu)) {
    padding-left: var(--space-4);
  }

  .c-header__sheet {
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    z-index: 1;
    box-sizing: border-box;
    padding: var(--space-3) var(--space-4);
    background: var(--header-sheet-bg);
    border-bottom: var(--bw-hair) solid var(--header-sheet-border);
    box-shadow: var(--header-sheet-shadow);
  }
</style>
