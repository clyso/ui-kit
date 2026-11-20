<script setup lang="ts">
  import { useSlots } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import CAvatar from '../CAvatar/CAvatar.vue';

  interface Props {
    /** Who: the actor's name, or the bot's ("Camila Ortega", "flux-cd"). */
    name: string;

    /** The avatar's letters; left out, taken from the name. */
    initials?: string;

    /** An automation: the avatar takes the bot's colour. */
    bot?: boolean;

    /** The full record in the ledger: the chip becomes a link to it. */
    href?: string;

    /** Read after a bot's name, so it is never taken for a person. */
    botLabel?: string;
  }

  withDefaults(defineProps<Props>(), {
    initials: undefined,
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
    class="c-ledger-mention"
    :class="{ 'c-ledger-mention--bot': bot }"
    :href="href"
  >
    <CAvatar
      class="c-ledger-mention__avatar"
      :class="{ 'c-ledger-mention__avatar--bot': bot }"
      :name="name"
      :initials="initials"
      size="xs"
      decorative
    />
    <span class="c-ledger-mention__name"
      ><slot v-if="ownText()"></slot
      ><template v-else>{{ name }}</template></span
    ><span
      v-if="bot"
      class="c-ledger-mention__sr"
      >, {{ botLabel }}</span
    >
  </component>
</template>

<style scoped>
  /* A bot's avatar in the ledger's bot colour, over the avatar's tokens. */
  .c-ledger-mention__avatar--bot {
    --avatar-fg: var(--ledger-bot-avatar-fg);
    --avatar-bg: var(--ledger-bot-avatar-bg);
  }

  /* An entry quoted in prose: a runbook, a postmortem. */
  .c-ledger-mention {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    max-width: 100%;
    padding: 2px var(--space-2) 2px 3px;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    line-height: 1.4;
    vertical-align: baseline;
    color: var(--ledger-mention-fg);
    text-decoration: none;
    background: var(--ledger-mention-bg);
    border: var(--ledger-mention-frame);
    border-radius: var(--radius-pill, 999px);
  }

  a.c-ledger-mention:hover {
    background: var(--ledger-mention-hover-bg);
    border: var(--ledger-mention-hover-frame);
  }

  a.c-ledger-mention:focus-visible {
    outline: var(--focus-ring-width, 2px) solid var(--focus-ring-color);
    outline-offset: 1px;
  }

  .c-ledger-mention__name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .c-ledger-mention__sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
