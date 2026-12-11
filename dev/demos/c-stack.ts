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
    'Blocks one under another, a set space apart: a panel’s alert, facts and cards, a page’s sections, a list. `gap` takes a step of the spacing scale by name (`gap="4"` is `--space-4`, 16 px); the default, `stack`, follows the density, as a form’s fields do. Every block fills the width; `align="start"` keeps each at its own. `direction="horizontal"` puts them side by side, `wrap` lets them go to the next line. `tag="ul"` makes a list. A row of buttons or tags is a `CSpace`.',
  component: CStack,
  scene: StackScene,
  playgroundStyle: 'width: 100%',
  slotCode:
    '<CCard size="sm" title="Health">…</CCard>\n<CCard size="sm" title="Raw capacity">…</CCard>\n<CCard size="sm" title="Objects">…</CCard>',
  examples: [
    {
      title: 'Blocks one under another',
      description:
        'The default: a column, every block as wide as the stack, `stack` apart: 16 px in cozy, 10 in compact, 24 in comfortable (switch the density at the top). It stands for `display: flex; flex-direction: column; gap: var(--d-stack)` written by hand; no block needs a margin or a wrapper.',
      items: [],
      live: { component: StackPanel, source: stackPanelSource },
    },
    {
      title: 'Stacks inside stacks',
      description:
        'Each stack keeps its own `gap`: sections `7` (32 px) apart, a title and its line `1` (4 px) apart, the title block and its switch `3`. Any step of the scale by name, `0` to `12`, or `stack`.',
      items: [],
      live: { component: StackSections, source: stackSectionsSource },
    },
    {
      title: 'Each block at its own width',
      description:
        '`align="start"` keeps every block at its own width, at the left: the button stays a button instead of filling the column, as it would with the default `stretch`. `center` and `end` put the blocks in the middle and at the right.',
      items: [],
      live: { component: StackAlign, source: stackAlignSource },
    },
    {
      title: 'Spread down a column',
      description:
        'A column given a height has room to spare: `justify="space-between"` keeps the status at the top and puts the buttons at the foot, so two panels with words of different lengths keep their buttons level. `center` and `end` gather the blocks in the middle or at the foot; `space-around` and `space-evenly` share the room round them too.',
      items: [],
      live: { component: StackSpread, source: stackSpreadSource },
    },
    {
      title: 'A list',
      description:
        '`tag="ul"` makes the stack a list, shown without bullets and still announced as a list with its count; each row is a `CSpace` with `tag="li"`, `justify="space-between"` putting the key at the left and its tag and copy button at the right. When the row is too narrow, the right part wraps under the key.',
      items: [],
      live: { component: StackList, source: stackListSource },
    },
    {
      title: 'Side by side',
      description:
        '`direction="horizontal"` puts the blocks in a row: an icon beside the text it marks, `align="start"` at the top of the first line. Unlike a `CSpace`, the row does not wrap unless `wrap` is set. Bind `direction` to the viewport to stack on a phone what stands side by side on a wide screen: `:direction="isMobile ? \'vertical\' : \'horizontal\'"`, `isMobile` from `useViewport()`.',
      items: [],
      live: { component: StackSideBySide, source: stackSideBySideSource },
    },
    {
      title: 'A row that wraps',
      description:
        '`direction="horizontal"` with `wrap`: figures side by side on a wide screen go to the next line where the row is too narrow for them all, `gap` apart between the lines too. Each card here is given a width to keep (`flex: 1 1 200px`) and shares what is left of its line. A column wraps only when it is given a height.',
      items: [],
      live: { component: StackWrap, source: stackWrapSource },
    },
  ],
};
