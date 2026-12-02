<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { CButton, CDropdown } from '../../src';
  import type {
    ButtonVariant,
    DropdownItem,
    DropdownOption,
    DropdownPlacement,
    IconName,
    Key,
  } from '../../src';

  // An example of CDropdown with a real trigger, holding the state an app
  // would: the chosen value, and the toggles flipped on select.
  const props = withDefaults(
    defineProps<{
      options: DropdownOption[];
      modelValue?: Key | null;
      placement?: DropdownPlacement;
      width?: 'trigger' | number | string;
      maxHeight?: number;
      ariaLabel?: string;
      trigger?: string;
      triggerVariant?: ButtonVariant;
      triggerIcon?: IconName;
      /** The trigger shows only its icon; `trigger` names it. */
      iconOnly?: boolean;
      footer?: string;
    }>(),
    {
      modelValue: undefined,
      placement: 'bottom-start',
      width: undefined,
      maxHeight: undefined,
      ariaLabel: undefined,
      trigger: 'Actions',
      triggerVariant: 'outline',
      triggerIcon: undefined,
      iconOnly: false,
      footer: undefined,
    },
  );

  // A copy it may change; JSON, since the playground hands in a reactive
  // proxy that structuredClone refuses.
  function copy(list: DropdownOption[]): DropdownOption[] {
    return JSON.parse(JSON.stringify(list)) as DropdownOption[];
  }

  const options = ref<DropdownOption[]>(copy(props.options));
  const value = ref(props.modelValue);

  watch(
    () => props.options,
    (next) => (options.value = copy(next)),
  );
  watch(
    () => props.modelValue,
    (next) => (value.value = next),
  );

  // A dropdown that picks one says the pick on its trigger ("Preset:
  // Small objects"), so choosing another shows on the page.
  const triggerText = computed(() => {
    if (value.value === undefined) {
      return props.trigger;
    }

    const chosen = options.value
      .flatMap((option) =>
        option.type === 'group' ? option.children : [option],
      )
      .find((option) => option.key === value.value);

    return chosen && 'label' in chosen
      ? `${props.trigger}: ${chosen.label}`
      : props.trigger;
  });

  function flip(key: Key, item: DropdownItem): void {
    if (item.checked === undefined) {
      return;
    }

    const all = options.value.flatMap((option) =>
      option.type === 'group' ? option.children : [option],
    ) as DropdownItem[];
    const found = all.find((entry) => entry.key === key);

    if (found) {
      found.checked = !found.checked;
    }
  }
</script>

<template>
  <CDropdown
    v-model="value"
    :options="options"
    :placement="placement"
    :width="width"
    :max-height="maxHeight"
    :aria-label="ariaLabel"
    @select="flip"
  >
    <CButton
      :variant="triggerVariant"
      :icon="triggerIcon"
      :label="iconOnly ? trigger : undefined"
    >
      <template v-if="!iconOnly">{{ triggerText }}</template>
    </CButton>

    <template
      v-if="footer"
      #footer
    >
      {{ footer }}
    </template>
  </CDropdown>
</template>
