import { nextTick, ref, type Ref } from 'vue';

/**
 * What a field of tokens says when one is taken out ("Removed Lisbon"): the
 * token leaves the screen, and a screen reader would hear nothing. The
 * field shows `said` in a visually hidden status. The multiple select's,
 * the tree select's and the tag input's.
 */
export function useRemovedStatus(): {
  said: Ref<string>;
  announce: (words: string) => void;
} {
  const said = ref('');

  function announce(words: string): void {
    // Emptied first, so the same words twice are read out twice.
    said.value = '';
    void nextTick(() => {
      said.value = words;
    });
  }

  return { said, announce };
}
