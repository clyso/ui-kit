<script setup lang="ts">
  import { computed, useSlots } from 'vue';
  import type { AnchorHTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import { useLocale } from '../../i18n/useLocale';
  import CAvatar from '../CAvatar/CAvatar.vue';
  import CEllipsis from '../CEllipsis/CEllipsis.vue';

  // Native attributes (`AnchorHTMLAttributes`) go to its root: an `<a>` with
  // `href`, else a `<span>`.
  interface Props extends /* @vue-ignore */ Omit<AnchorHTMLAttributes, 'href'> {
    /** The name of the person or bot, such as "Camila Ortega" or "flux-cd". */
    name: string;

    /** The letters in the avatar. When not set, they are taken from `name`. */
    initials?: string;

    /** The address of the avatar's picture. While it loads, or if it fails to load, the initials show. */
    src?: string;

    /** Marks an automation, not a person. The avatar takes the bot colour, and screen readers read `botLabel` after the name. */
    bot?: boolean;

    /** Makes the persona a link to this address, for example the person's profile. */
    href?: string;

    /**
     * The word screen readers read after a bot's name, so that it is not
     * taken for a person. When not set, the locale's word is used ("bot" in
     * English).
     */
    botLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    initials: undefined,
    src: undefined,
    bot: false,
    href: undefined,
    botLabel: undefined,
  });

  defineSlots<{
    /** Text to show instead of the name. The avatar still uses `name`. */
    default?: () => unknown;
  }>();

  // A slot passed but empty leaves the name in place.
  const slots = useSlots();
  const ownText = (): boolean => hasContent(slots.default?.());

  const locale = useLocale();
  const botName = computed(() => props.botLabel ?? locale.value.persona.bot);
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
      >, {{ botName }}</span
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
