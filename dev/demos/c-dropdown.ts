import DropdownDemo from '../previews/DropdownDemo.vue';
import DropdownAssign from './live/DropdownAssign.vue';
import dropdownAssignSource from './live/DropdownAssign.vue?raw';
import type { ComponentDemo } from '../types';

export const cDropdownDemo: ComponentDemo = {
  name: 'CDropdown',
  summary:
    'A dropdown is a menu of commands that opens from a button. Use it for the actions of a table row, an account menu or a choice such as a sort order. Put the trigger, usually a `CButton`, in the default slot and the items in `options`. The `select` event tells which item the user chose. To pick one option out of several, bind `v-model`. From the keyboard, [[up]] and [[down]] move between items, [[home]] and [[end]] jump to the first and last item, and typing the first letters of a label moves to that item. [[enter]] or [[space]] chooses the item. [[esc]] and [[tab]] close the menu and return the focus to the trigger.',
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
        'Keep related items together and add an `icon` where it helps. A `shortcut` is shown at the end of the row; the app must handle the key itself. Put a `{ type: "divider" }` before a `danger` item, which goes last. A `disabled` item is shown, but it cannot be chosen and the arrow keys skip it.',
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
      title: 'More actions for a table row',
      description:
        'Use a ghost icon button as the trigger, with a label that names the row it acts on. `placement="bottom-end"` lines the menu up with the button\'s right edge, which suits a button at the end of a row.',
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
      title: 'Picking one option',
      description:
        'With `v-model`, the items work as radio items and the chosen one shows a tick. Choosing another item updates the value and closes the menu. The `description` of an item adds a second line under the label that explains the choice.',
      items: [
        {
          // The trigger, shown in the code; the example draws its own.
          children: '<CButton>Preset: Small objects</CButton>',
          props: {
            // The trigger says what is chosen, as it follows the pick.
            trigger: 'Preset',
            modelValue: 'small',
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
      title: 'An avatar instead of an icon',
      description:
        'The `icon` slot replaces the icon of every item with your own content, here a `CAvatar` of each person. The label and the description are still shown as usual.',
      items: [],
      live: { component: DropdownAssign, source: dropdownAssignSource },
    },
    {
      title: 'Groups and toggles',
      description:
        'A `{ type: "group" }` shows a heading above its `children`. An item with `checked` is a toggle: it shows a tick while it is on, and the menu stays open after a click, so the user can switch several toggles at once. The `footer` slot adds a note below the items.',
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
