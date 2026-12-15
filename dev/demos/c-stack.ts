import { CStack } from '../../src';
import StackAlign from './live/StackAlign.vue';
import stackAlignSource from './live/StackAlign.vue?raw';
import StackList from './live/StackList.vue';
import stackListSource from './live/StackList.vue?raw';
import StackPanel from './live/StackPanel.vue';
import stackPanelSource from './live/StackPanel.vue?raw';
import StackScene from './live/StackScene.vue';
import StackSections from './live/StackSections.vue';
import stackSectionsSource from './live/StackSections.vue?raw';
import StackSideBySide from './live/StackSideBySide.vue';
import stackSideBySideSource from './live/StackSideBySide.vue?raw';
import StackSpread from './live/StackSpread.vue';
import stackSpreadSource from './live/StackSpread.vue?raw';
import StackWrap from './live/StackWrap.vue';
import stackWrapSource from './live/StackWrap.vue?raw';
import type { ComponentDemo } from '../types';

export const cStackDemo: ComponentDemo = {
  name: 'CStack',
  summary:
    'A stack is a layout container that places blocks one under another with an even space between them. Use it to lay out the content of a panel (an alert, a list of facts, cards), the sections of a page, or a list, instead of writing margins by hand. For a row of buttons or tags, use `CSpace` instead. `gap` sets the space between the blocks as a step of the spacing scale, by name: `gap="4"` is `--space-4`, 16 px. The default, `stack`, follows the density, like the space between the fields of a form. By default every block fills the width; `align="start"` keeps each block at its own width. `direction="horizontal"` places the blocks side by side, and `wrap` lets them continue on the next line. `tag="ul"` turns the stack into a list.',
  component: CStack,
  scene: StackScene,
  playgroundStyle: 'width: 100%',
  slotCode:
    '<CCard size="sm" title="Health">…</CCard>\n<CCard size="sm" title="Raw capacity">…</CCard>\n<CCard size="sm" title="Objects">…</CCard>',
  examples: [
    {
      title: 'Blocks one under another',
      description:
        'By default, the stack is a column. Every block is as wide as the stack, and the space between blocks is `stack`: 16 px in cozy density, 10 px in compact and 24 px in comfortable (switch the density at the top of the page). It replaces writing `display: flex; flex-direction: column; gap: var(--d-stack)` by hand, and the blocks need no margins or wrappers.',
      items: [],
      live: { component: StackPanel, source: stackPanelSource },
    },
    {
      title: 'Stacks inside stacks',
      description:
        'Each stack has its own `gap`. Here the sections are `7` (32 px) apart, a title and the line under it are `1` (4 px) apart, and the title block and its switch are `3` (12 px) apart. `gap` takes any step of the scale by name, from `0` to `12`, or `stack`.',
      items: [],
      live: { component: StackSections, source: stackSectionsSource },
    },
    {
      title: 'Each block at its own width',
      description:
        '`align="start"` keeps every block at its own width, on the left. Here the button keeps its normal width instead of filling the column, as it would with the default `stretch`. `center` and `end` place the blocks in the middle and on the right.',
      items: [],
      live: { component: StackAlign, source: stackAlignSource },
    },
    {
      title: 'Spreading blocks down a column',
      description:
        'When a column has a set height, it may have spare room. `justify="space-between"` keeps the status at the top and moves the buttons to the bottom, so the buttons of two panels line up even when their texts have different lengths. `center` and `end` gather the blocks in the middle or at the bottom. `space-around` and `space-evenly` also share the spare room around the blocks.',
      items: [],
      live: { component: StackSpread, source: stackSpreadSource },
    },
    {
      title: 'List',
      description:
        '`tag="ul"` turns the stack into a list. It is shown without bullets, but screen readers still announce it as a list with the number of items. Each row is a `CSpace` with `tag="li"`, and `justify="space-between"` puts the key on the left and its tag and copy button on the right. When a row is too narrow, the right part wraps under the key.',
      items: [],
      live: { component: StackList, source: stackListSource },
    },
    {
      title: 'Side by side',
      description:
        '`direction="horizontal"` places the blocks in a row. Here an icon stands beside its text, and `align="start"` keeps it at the top, next to the first line. Unlike `CSpace`, the row does not wrap unless `wrap` is set. To place blocks side by side on a wide screen and one under another on a phone, bind `direction` to the viewport: `:direction="isMobile ? \'vertical\' : \'horizontal\'"`, with `isMobile` from `useViewport()`.',
      items: [],
      live: { component: StackSideBySide, source: stackSideBySideSource },
    },
    {
      title: 'Row that wraps',
      description:
        'With `direction="horizontal"` and `wrap`, the blocks stand side by side on a wide screen and move to the next line when the row is too narrow for all of them. The lines are also `gap` apart. Here each card has a base width (`flex: 1 1 200px`) and shares the rest of its line with the others. A column wraps only when it has a set height.',
      items: [],
      live: { component: StackWrap, source: stackWrapSource },
    },
  ],
};
