<script setup lang="ts">
  import hljs from 'highlight.js/lib/core';
  import typescript from 'highlight.js/lib/languages/typescript';
  import xml from 'highlight.js/lib/languages/xml';
  import { computed, ref } from 'vue';
  import { CButton } from '../../src';

  // Markup is highlighted as HTML; a <script> block inside it as TypeScript,
  // under the name the HTML grammar looks for.
  hljs.registerLanguage('xml', xml);
  hljs.registerLanguage('javascript', typescript);

  const props = defineProps<{ code: string }>();

  // A Vue binding (`:prop`, `@event`, `v-…`) holds an expression, not text:
  // its value is highlighted as TypeScript, as an editor does.
  const BINDING =
    /(<span class="hljs-attr">(?::|@|v-)[^<]*<\/span>=<span class="hljs-string">)&quot;([\s\S]*?)&quot;<\/span>/g;

  function unescape(html: string): string {
    return html
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  }

  // highlight.js escapes the source, so the result is safe to set as HTML.
  const highlighted = computed(() =>
    hljs
      .highlight(props.code, { language: 'xml' })
      .value.replace(
        BINDING,
        (_, start: string, expression: string) =>
          `${start}&quot;</span>${
            hljs.highlight(unescape(expression), { language: 'javascript' })
              .value
          }<span class="hljs-string">&quot;</span>`,
      ),
  );

  const copied = ref(false);

  async function copy(code: string): Promise<void> {
    await navigator.clipboard.writeText(code);
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1200);
  }
</script>

<template>
  <div class="snippet">
    <!-- eslint-disable-next-line vue/no-v-html -->
    <pre
      class="snippet__code"
      v-html="highlighted"
    ></pre>

    <CButton
      class="snippet__copy"
      variant="secondary"
      size="xs"
      @click="copy(code)"
    >
      {{ copied ? 'Copied' : 'Copy' }}
    </CButton>
  </div>
</template>

<style scoped>
  .snippet {
    position: relative;
  }

  .snippet__code {
    margin: 0;
    padding: var(--space-4) var(--space-5);
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    line-height: 1.7;
    color: var(--code-fg);
    background: var(--code-bg);
    border: var(--bw-hair) solid var(--code-border);
    border-left: var(--bw-accent) solid var(--primary);
    border-radius: var(--radius-md);
  }

  /* The design system's code palette: tags gold, attributes teal, strings
     olive, keywords gold, functions blue, numbers red. */
  .snippet__code :deep(.hljs-tag),
  .snippet__code :deep(.hljs-punctuation) {
    color: var(--code-punctuation);
  }

  .snippet__code :deep(.hljs-name),
  .snippet__code :deep(.hljs-keyword) {
    color: var(--code-keyword);
  }

  .snippet__code :deep(.hljs-attr),
  .snippet__code :deep(.hljs-type),
  .snippet__code :deep(.hljs-title.class_) {
    color: var(--code-type);
  }

  .snippet__code :deep(.hljs-string) {
    color: var(--code-string);
  }

  .snippet__code :deep(.hljs-title.function_),
  .snippet__code :deep(.hljs-built_in) {
    color: var(--code-function);
  }

  .snippet__code :deep(.hljs-number),
  .snippet__code :deep(.hljs-literal) {
    color: var(--code-number);
  }

  .snippet__code :deep(.hljs-operator) {
    color: var(--code-operator);
  }

  .snippet__code :deep(.hljs-comment),
  .snippet__code :deep(.hljs-meta) {
    font-style: italic;
    color: var(--code-comment);
  }

  .snippet__copy {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
  }
</style>
