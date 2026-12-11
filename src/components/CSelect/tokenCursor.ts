import { ref, type Ref } from 'vue';

/**
 * The keyboard's cursor on a field's tokens, for Backspace or Delete to take
 * the one under it. It is drawn while the focus stays in the filter, so
 * `moveTo` names the token it lands on through the field's status, as a
 * token taken out is named. The multiple select's, the tree select's and
 * the tag input's.
 */
export function useTokenCursor(
  labels: () => string[],
  announce: (words: string) => void,
): {
  cursor: Ref<number | null>;
  moveTo: (to: number | null) => void;
} {
  const cursor = ref<number | null>(null);

  function moveTo(to: number | null): void {
    cursor.value = to;

    const label = to === null ? undefined : labels()[to];

    if (label !== undefined) {
      announce(label);
    }
  }

  return { cursor, moveTo };
}
