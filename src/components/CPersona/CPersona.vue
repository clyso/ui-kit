<script setup lang="ts">
  import { useSlots } from 'vue';
  import type { AnchorHTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import CAvatar from '../CAvatar/CAvatar.vue';
  import CEllipsis from '../CEllipsis/CEllipsis.vue';

  // Native attributes (`AnchorHTMLAttributes`) go to its root: an `<a>` with
  // `href`, else a `<span>`.
  interface Props extends /* @vue-ignore */ Omit<AnchorHTMLAttributes, 'href'> {
    /** Who: a person's name, or a bot's ("Camila Ortega", "flux-cd"). */
    name: string;

    /** The avatar's letters; left out, taken from the name. */
    initials?: string;

    /** The avatar's picture; while it loads, and if it fails, the letters show. */
    src?: string;

    /** An automation, not a person: the avatar takes the bot colour. */
    bot?: boolean;

    /** Where the name leads (their profile, the record they made): the chip becomes a link. */
    href?: string;

    /** Read after a bot's name, so it is never taken for a person. */
    botLabel?: string;
  }

  withDefaults(defineProps<Props>(), {
    initials: undefined,
    src: undefined,
    bot: false,
    href: undefined,
    botLabel: 'bot',
  });

  defineSlots<{
    /** The text of the chip, in place of the name. */
    default?: () => unknown;
  }>();

  // A slot passed but empty leaves the name in place.
  const slots = useSlots();
  const ownText = (): boolean => hasContent(slots.default?.());
</script>

<template>
  <component
    :is="href ? 'a' : 'span'"
    class="c-persona"
    :class="{ 'c-persona--bot': bot }"
    :href="href"
  >
    <CAvatar
      class="c-persona__avatar"
      :class="{ 'c-persona__avatar--bot': bot }"
      :name="name"
      :initials="initials"
      :src="src"
      size="xs"
      decorative
    />
    <CEllipsis class="c-persona__name"
      ><slot v-if="ownText()"></slot
      ><template v-else>{{ name }}</template></CEllipsis
    ><span
      v-if="bot"
      class="c-persona__sr c-visually-hidden"
      >, {{ botLabel }}</span
    >
  </component>
</template>

<style scoped>
  /* A bot's avatar in the bot colour, over the avatar's tokens. */
  .c-persona__avatar--bot {
    --avatar-fg: var(--avatar-bot-fg);
    --avatar-bg: var(--avatar-bot-bg);
  }

  /* A person or a bot named in text, a table cell or a list. */
  .c-persona {
    display: inline-flex;
    gap: var(--persona-gap);
    align-items: center;
    max-width: 100%;
    padding: var(--persona-pad);
    font-family: var(--font-sans);
    font-size: var(--d-text-sm);
    line-height: 1.4;
    vertical-align: baseline;
    color: var(--persona-fg);
    text-decoration: none;
    background: var(--persona-bg);
    border: var(--persona-frame);
    border-radius: var(--persona-radius);
  }

  a.c-persona:hover {
    background: var(--persona-hover-bg);
    border: var(--persona-hover-frame);
  }

  a.c-persona:focus-visible {
    outline: var(--focus-ring-width) solid var(--focus-ring-color);
    outline-offset: var(--persona-focus-offset);
  }

  /* Cut short in a narrow column; the tooltip has the whole name. */
  .c-persona__name {
    min-width: 0;
  }
</style>
