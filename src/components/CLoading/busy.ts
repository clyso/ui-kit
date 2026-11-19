import {
  computed,
  inject,
  provide,
  watch,
  type InjectionKey,
  type Ref,
} from 'vue';

/**
 * What a busy block (CLoading, a refreshing CDataTable) tells what is
 * drawn inside it: a menu or a panel teleported out of it is not inert
 * with it, so it closes itself instead.
 */
export interface BusyContext {
  /** This block or one round it is busy, its overlay drawn. */
  busy: Ref<boolean>;
  /** `el` stands in a part that is busy now (and is inert). */
  busyAround: (el: Node | null | undefined) => boolean;
}

const BUSY: InjectionKey<BusyContext> = Symbol.for('clyso-loading-busy');

/**
 * Tells the components inside that `content` is busy while `shown`.
 * Returns the busy block round this one, if any.
 */
export function provideBusy(
  shown: Ref<boolean>,
  content: Ref<HTMLElement | null | undefined>,
): BusyContext | null {
  const parent = inject(BUSY, null);

  provide(BUSY, {
    busy: computed(() => shown.value || (parent?.busy.value ?? false)),
    busyAround: (el) =>
      (!!el && shown.value && !!content.value?.contains(el)) ||
      (parent?.busyAround(el) ?? false),
  });

  return parent;
}

/**
 * Closes a floating part whose trigger is in a block that turns busy. Run
 * at once, as the block turns busy, so the focus goes back to the trigger
 * before the block turns inert, and the block holds it from there.
 */
export function useCloseWhenBusy(
  trigger: Ref<HTMLElement | null | undefined>,
  isOpen: () => boolean,
  close: () => void,
): void {
  const context = inject(BUSY, null);

  if (!context) {
    return;
  }

  watch(
    context.busy,
    (busy) => {
      if (busy && isOpen() && context.busyAround(trigger.value)) {
        close();
      }
    },
    { flush: 'sync' },
  );
}
