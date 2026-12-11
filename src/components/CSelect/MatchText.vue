<script setup lang="ts">
  import { computed } from 'vue';

  // A text with what was typed marked: the first match in a row's label (a
  // select's filter, the command palette, a tree select), every match in a
  // log line. Every search in the kit marks it one way.
  const props = defineProps<{
    /** The label. */
    text: string;
    /** What was typed; nothing is marked while it is empty. */
    search: string;
    /** Every match marked, not the first only: a log line. */
    all?: boolean;
  }>();

  const pieces = computed(() => {
    const typed = props.search.trim().toLowerCase();
    const out: { text: string; match: boolean }[] = [];

    if (!typed) {
      return [{ text: props.text, match: false }];
    }

    const lower = props.text.toLowerCase();
    let from = 0;
    let at = lower.indexOf(typed);

    while (at !== -1) {
      if (at > from) {
        out.push({ text: props.text.slice(from, at), match: false });
      }

      out.push({ text: props.text.slice(at, at + typed.length), match: true });
      from = at + typed.length;
      at = props.all ? lower.indexOf(typed, from) : -1;
    }

    if (from < props.text.length) {
      out.push({ text: props.text.slice(from), match: false });
    }

    return out;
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
    padding: 0 var(--match-px);
    font-weight: 600;
    color: var(--match-fg);
    background: var(--match-bg);
    border-radius: var(--radius-sm);
  }
</style>
