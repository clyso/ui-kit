<script setup lang="ts">
  import { computed, ref } from 'vue';
  import type { ButtonHTMLAttributes } from 'vue';
  import type { DropdownOption } from '../../types/dropdown';
  import CAvatar from '../CAvatar/CAvatar.vue';
  import CButton from '../CButton/CButton.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';
  import { useLocale } from '../../i18n/useLocale';
  import { languageName, languageShort } from './names';

  // A class, a test id, a listener: for the button the app placed, not for
  // the menu the dropdown teleports.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`ButtonHTMLAttributes`) go to its `<button>` (a
  // `CButton`).
  interface Props extends /* @vue-ignore */ Omit<
    ButtonHTMLAttributes,
    'color' | 'disabled' | 'type'
  > {
    /**
     * The languages to choose from, as language tags: `en`, `de`, `pt-BR`,
     * `zh-Hans`. The menu lists each one by its own name (Deutsch,
     * Français, 简体中文), which the browser provides, so the names need no
     * translation.
     */
    languages: string[];

    /**
     * The button's name for screen readers, read out before the current
     * language. When left out, the locale's text ("Language" in English).
     */
    ariaLabel?: string;

    /**
     * The current language, one of `languages` (`v-model`). When unbound,
     * the picker starts on the first language and remembers the choice
     * itself.
     */
    modelValue?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    ariaLabel: undefined,
    modelValue: undefined,
  });

  const emit = defineEmits<{
    'update:modelValue': [value: string];
  }>();

  // Unbound, the picker keeps the language picked last itself.
  const picked = ref<string>();

  const locale = useLocale();

  const label = computed(
    () => props.ariaLabel ?? locale.value.languagePicker.label,
  );

  const current = computed(
    () => props.modelValue ?? picked.value ?? props.languages[0] ?? '',
  );

  // Each language by its own name, and under it by the name the language
  // that is on gives it, when the two differ: a reader who landed on a
  // language they cannot read still finds their own.
  const options = computed<DropdownOption<string>[]>(() =>
    props.languages.map((tag) => {
      const own = languageName(tag, tag);
      const here = languageName(tag, current.value);

      return {
        key: tag,
        label: own,
        description: here === own ? undefined : here,
      };
    }),
  );

  function choose(tag: string): void {
    picked.value = tag;
    emit('update:modelValue', tag);
  }
</script>

<template>
  <CDropdown
    :options="options"
    :model-value="current"
    :aria-label="label"
    placement="bottom-end"
    @update:model-value="choose"
  >
    <!-- Named by the language and the letters it shows, so a voice saying
         "DE" finds it (the visible label is a part of the name). Not in
         brackets: a name's words in brackets do not count as its words. -->
    <CButton
      v-bind="$attrs"
      class="c-language-picker"
      variant="ghost"
      icon="globe"
      :aria-label="`${label}: ${languageName(current, current)}, ${languageShort(current)}`"
      >{{ languageShort(current) }}</CButton
    >

    <template #icon="{ option }">
      <CAvatar
        shape="circle"
        size="sm"
        decorative
        :initials="languageShort(option.key)"
        :name="option.label"
      />
    </template>
  </CDropdown>
</template>

<style scoped>
  .c-language-picker {
    padding-inline: var(--language-picker-pad);
  }
</style>
