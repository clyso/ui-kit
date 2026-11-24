<script setup lang="ts">
  import { computed } from 'vue';

  // A row's label with the first match of what was typed marked: a
  // select's filter and the command palette's search show it one way.
  const props = defineProps<{
    /** The label. */
    text: string;
    /** What was typed; nothing is marked while it is empty. */
    query: string;
  }>();

  const pieces = computed(() => {
    const typed = props.query.trim();
    const at = typed
      ? props.text.toLowerCase().indexOf(typed.toLowerCase())
      : -1;

    if (at < 0) {
      return [{ text: props.text, match: false }];
    }

    return [
      { text: props.text.slice(0, at), match: false },
      { text: props.text.slice(at, at + typed.length), match: true },
      { text: props.text.slice(at + typed.length), match: false },
    ].filter((piece) => piece.text !== '');
  });
</script>

<template>
  <template
    v-for="(piece, at) in pieces"
    :key="at"
    ><mark
      v-if="piece.match"
      class="c-match"
      >{{ piece.text }}</mark
    ><template v-else>{{ piece.text }}</template></template
  >
</template>

<style scoped>
  /* What was typed, on the design system's swath for search hits. */
  .c-match {
    padding: 0 1px;
    font-weight: 600;
    color: var(--match-fg);
    background: var(--match-bg);
    border-radius: 2px;
  }
</style>
