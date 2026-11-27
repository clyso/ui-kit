import DropdownDemo from '../previews/DropdownDemo.vue';
import type { ComponentDemo } from '../types';

export const cDropdownDemo: ComponentDemo = {
  name: 'CDropdown',
  summary:
    "A list of commands opened from a button: a row's actions, the account menu, a sort order. Put the trigger, any element, in the default slot and the items in `options`; `select` gives the one picked. [[up]] [[down]] move, [[home]] and [[end]] jump, typing a label's first letters finds it, [[enter]] or [[space]] runs it, [[esc]] and [[tab]] close and give the focus back to the trigger.",
  component: DropdownDemo,
  // The playground draws its own trigger; the code shows it.
  slotCode: '<CButton>Actions</CButton>',
  playgroundProps: {
    options: [
      {
        key: 'migrate',
        label: 'Run migration',
        icon: 'play',
        shortcut: 'mod+r',
      },
      { key: 'test', label: 'Test connection', icon: 'plug' },
      { type: 'divider' },
      { key: 'delete', label: 'Delete cluster', icon: 'trash', danger: true },
    ],
  },
  examples: [
    {
      title: 'Commands',
      description:
        'Related items together, an `icon` where it helps, a `shortcut` at the end (shown only: the app binds it). A `{ type: "divider" }` before the `danger` item, which goes last. A `disabled` item is shown and passed over by the keys.',
      items: [
        {
          // The trigger, shown in the code; the example draws its own.
          children: '<CButton>Actions</CButton>',
          props: {
            ariaLabel: 'Cluster actions',
            options: [
              {
                key: 'migrate',
                label: 'Run migration',
                icon: 'play',
                shortcut: 'mod+r',
              },
              { key: 'test', label: 'Test connection', icon: 'plug' },
              { key: 'bucket', label: 'Add bucket', icon: 'plus' },
              { type: 'divider' },
              { key: 'edit', label: 'Edit settings', icon: 'edit' },
              {
                key: 'export',
                label: 'Export config',
                icon: 'export',
                disabled: true,
              },
              { type: 'divider' },
              {
                key: 'delete',
                label: 'Delete cluster',
                icon: 'trash',
                danger: true,
              },
            ],
          },
        },
      ],
    },
    {
      title: "A row's overflow",
      description:
        'A ghost icon button, named for the row it acts on. `placement="bottom-end"` lines the menu up with the button\'s right edge, at the end of a row.',
      items: [
        {
          // The trigger, shown in the code; the example draws its own.
          children:
            '<CButton variant="ghost" icon="more-vertical" label="More actions for johndoe" />',
          props: {
            trigger: 'More actions for johndoe',
            triggerVariant: 'ghost',
            triggerIcon: 'more-vertical',
            iconOnly: true,
            placement: 'bottom-end',
            options: [
              { key: 'keys', label: 'Rotate keys' },
              { key: 'quota', label: 'Edit quota' },
              { type: 'divider' },
              { key: 'remove', label: 'Remove user', danger: true },
            ],
          },
        },
      ],
    },
    {
      title: 'One of several',
      description:
        'With `v-model:value` the items are radio items and the chosen one is ticked; picking another sets it and closes. A second line under the label (`description`) says what a choice means.',
      items: [
        {
          // The trigger, shown in the code; the example draws its own.
          children: '<CButton>Preset: Small objects</CButton>',
          props: {
            // The trigger says what is chosen, as it follows the pick.
            trigger: 'Preset',
            value: 'small',
            width: 280,
            options: [
              {
                key: 'small',
                label: 'Small objects',
                description: '4 KiB, 64 threads',
              },
              {
                key: 'large',
                label: 'Large objects',
                description: '4 MiB, 16 threads',
              },
              {
                key: 'mixed',
                label: 'Mixed',
                description: '70 % small, 30 % large',
              },
            ],
          },
        },
      ],
    },
    {
      title: 'Groups and toggles',
      description:
        'A `{ type: "group" }` has a heading over its `children`. An item with `checked` is a toggle: it shows a tick while on and the menu stays open, so several can be flipped. The `footer` slot puts a note under the items.',
      items: [
        {
          // The trigger, shown in the code; the example draws its own.
          children: '<CButton>View</CButton>',
          // Shown in the code; the example draws it from `footer`.
          slotText: { footer: 'Saved for this browser' },
          props: {
            trigger: 'View',
            footer: 'Saved for this browser',
            options: [
              {
                type: 'group',
                key: 'show',
                label: 'Show',
                children: [
                  { key: 'full', label: 'Full document', checked: false },
                  { key: 'defaults', label: 'Default values', checked: true },
                ],
              },
              { type: 'divider' },
              {
                key: 'copy',
                label: 'Copy YAML',
                icon: 'copy',
                shortcut: 'mod+c',
              },
            ],
          },
        },
      ],
    },
  ],
};
