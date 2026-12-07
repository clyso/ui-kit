<script setup lang="ts">
  import { computed, ref, warn, watch } from 'vue';
  import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'vue';
  import { initialsOf } from '../../helpers/initials';
  import type { AvatarShape, AvatarSize } from '../../types/avatar';
  import CIcon from '../CIcon/CIcon.vue';

  // Native attributes (`AnchorHTMLAttributes`, `ButtonHTMLAttributes`) go to
  // its root: an `<a>` with `href`, a `<button>` with `clickable`, else a
  // `<span>`.
  interface Props extends /* @vue-ignore */ Omit<
    AnchorHTMLAttributes & ButtonHTMLAttributes,
    'name' | 'href'
  > {
    /**
     * Whose avatar: a name ("Camila Ortega", "flux-cd").
     * The letters come from it, and it is the avatar's accessible name
     * unless `decorative`.
     */
    name?: string;

    /** The letters, in place of those taken from `name` ("FX"). Two at most read well. */
    initials?: string;

    /**
     * A picture. While it loads, and if it fails, the letters show in its
     * place.
     */
    src?: string;

    /** `xs` 16 inside a chip, `sm` 24 in a dense row, `md` 32, `lg` 40 on a profile. */
    size?: AvatarSize;

    /**
     * `circle`, or `square` with rounded corners. Two shapes can tell two
     * kinds apart: people and bots, people and teams.
     */
    shape?: AvatarShape;

    /**
     * Opens something, the account menu in a header: the avatar becomes a
     * button. Put it in a `CDropdown` as the trigger, or listen to `click`.
     * Its accessible name is `name`.
     */
    clickable?: boolean;

    /** Where it leads, a profile page: the avatar becomes a link. */
    href?: string;

    /**
     * The name is written beside it: hidden from assistive technology, so
     * the name is not read twice.
     */
    decorative?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    name: undefined,
    initials: undefined,
    src: undefined,
    size: 'md',
    shape: 'circle',
    clickable: false,
    href: undefined,
    decorative: false,
  });

  // A blank name is no name: no empty label for a screen reader.
  const person = computed(() => props.name?.trim() || undefined);

  const letters = computed(
    () =>
      props.initials?.trim() || (person.value ? initialsOf(person.value) : ''),
  );

  // A picture that fails gives its place back to the letters; a new one
  // gets its chance.
  const failed = ref(false);

  watch(
    () => props.src,
    () => (failed.value = false),
  );

  // A link or a button: something to press, always named.
  const tag = computed(() =>
    props.href ? 'a' : props.clickable ? 'button' : 'span',
  );
  const interactive = computed(() => tag.value !== 'span');

  const named = computed(
    () => (interactive.value || !props.decorative) && !!person.value,
  );

  let warned = false;

  watch(
    () => [props.name, props.decorative, interactive.value],
    () => {
      if (person.value || warned) return;

      if (interactive.value) {
        warned = true;
        warn('CAvatar: a clickable avatar needs `name`: it is the only label.');
      } else if (!props.decorative) {
        warned = true;
        warn(
          'CAvatar: give `name`, or `decorative` when the name is written beside it.',
        );
      }
    },
    { immediate: true },
  );
</script>

<template>
  <component
    :is="tag"
    class="c-avatar"
    :class="[
      `c-avatar--${size}`,
      {
        'c-avatar--square': shape === 'square',
        'c-avatar--interactive': interactive,
      },
    ]"
    :type="tag === 'button' ? 'button' : undefined"
    :href="href"
    :role="named && !interactive ? 'img' : undefined"
    :aria-label="named && !interactive ? person : undefined"
    :aria-hidden="named || interactive ? undefined : 'true'"
  >
    <!-- A button or a link is named by its text, the full name, as the
         initials it shows are a part of it (WCAG 2.5.3): read, not seen. -->
    <span
      v-if="named && interactive"
      class="c-visually-hidden"
      >{{ person }}</span
    >
    <span
      v-if="letters"
      class="c-avatar__letters"
      aria-hidden="true"
      >{{ letters }}</span
    >
    <!-- No name and no initials: someone not known yet, as Ant's default. -->
    <CIcon
      v-else
      class="c-avatar__icon"
      name="user"
      size="inherit"
    />
    <img
      v-if="src && !failed"
      class="c-avatar__image"
      :src="src"
      alt=""
      @error="failed = true"
    />
  </component>
</template>

<style scoped>
  /* Initials in a circle; a picture covers them once it has loaded. */
  .c-avatar {
    --_size: var(--avatar-md);
    --_fs: var(--avatar-fs-md);

    position: relative;
    display: inline-grid;
    /* A frame (high contrast) goes round the circle, not into the letters. */
    box-sizing: content-box;
    flex: none;
    place-items: center;
    width: var(--_size);
    height: var(--_size);
    overflow: hidden;
    font-family: var(--font-sans);
    font-size: var(--_fs);
    font-weight: var(--avatar-weight);
    line-height: 1;
    vertical-align: middle;
    color: var(--avatar-fg);
    user-select: none;
    background: var(--avatar-bg);
    border: var(--avatar-frame);
    border-radius: 50%;
    box-shadow: var(--avatar-ring);
  }

  .c-avatar--xs {
    --_size: var(--avatar-xs);
    --_fs: var(--avatar-fs-xs);
  }

  .c-avatar--sm {
    --_size: var(--avatar-sm);
    --_fs: var(--avatar-fs-sm);
  }

  .c-avatar--lg {
    --_size: var(--avatar-lg);
    --_fs: var(--avatar-fs-lg);
  }

  .c-avatar--square {
    border-radius: var(--avatar-square-radius);
  }

  /* Pressable: a button or a link with nothing of a button's look. */
  .c-avatar--interactive {
    padding: 0;
    margin: 0;
    text-decoration: none;
    cursor: pointer;
    outline: none;
    transition: box-shadow var(--dur-fast);
  }

  .c-avatar--interactive:hover {
    box-shadow: var(--avatar-hover-ring);
  }

  /* The kit's focus ring, as on a button. */
  .c-avatar--interactive:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--avatar-focus-ring);
  }

  .c-avatar__image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* Forced colours drop the fill: a frame keeps the circle. */
  @media (forced-colors: active) {
    .c-avatar {
      border: var(--bw-hair) solid CanvasText;
    }

    .c-avatar--interactive:focus-visible {
      outline: var(--focus-ring-width) solid Highlight;
      outline-offset: var(--focus-ring-offset);
    }
  }

  /* The person glyph in place of letters, as large as they read. */
  .c-avatar__icon {
    font-size: 1.6em;
  }
</style>
