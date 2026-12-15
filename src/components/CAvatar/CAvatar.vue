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
     * The name of the person or thing, such as "Camila Ortega" or "flux-cd".
     * The initials are taken from it. Screen readers read it as the
     * avatar's name, unless `decorative` is set.
     */
    name?: string;

    /** Initials to show instead of those taken from `name`, such as "FX". Use two letters at most. */
    initials?: string;

    /**
     * The address of a picture. While it loads, or if it fails to load, the
     * initials show in its place.
     */
    src?: string;

    /**
     * The size in pixels: `xs` is 16, for a chip inside text; `sm` is 24,
     * for a dense row; `md` is 32; `lg` is 40, for a profile.
     */
    size?: AvatarSize;

    /**
     * `circle`, or `square` with rounded corners. You can use the two shapes
     * to tell two kinds apart, such as people and bots.
     */
    shape?: AvatarShape;

    /**
     * Makes the avatar a button, for example to open the account menu in a
     * header. Use it as the trigger of a `CDropdown`, or listen to `click`.
     * The button's accessible name is `name`, so always give `name`.
     */
    clickable?: boolean;

    /** Makes the avatar a link to this address, for example a profile page. */
    href?: string;

    /**
     * Hides the avatar from screen readers. Use it when the name is written
     * next to the avatar, so the name is not read twice. Has no effect on a
     * clickable avatar or a link.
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
