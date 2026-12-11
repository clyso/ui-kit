import { CCoverPage } from '../../src';
import coverBasicSource from './live/CoverBasic.vue?raw';
import coverBrandedSource from './live/CoverBranded.vue?raw';
import coverFirstRunSource from './live/CoverFirstRun.vue?raw';
import type { ComponentDemo } from '../types';

export const cCoverPageDemo: ComponentDemo = {
  name: 'CCoverPage',
  summary:
    "One page that fills the window, with no menu: a product's start page, a first-run welcome. Render it in place of the app's `CLayout` on its route. The page's content goes in the default slot, one block that fills the room between the minimal `CHeader` (its `brand` and `end` slots) and the `CFooter` (the `footer` slot) and places what it holds: on the left, where the waves keep clear of the words, or in the middle. The design system's waves fill the window behind it: they drift and catch a light that follows the pointer; without motion they stand still, in high contrast they are outlines. `CSignInPage` is one, with its card in the middle.",
  component: CCoverPage,
  playgroundProps: {},
  slotCode: `<div class="start">
  <CStack class="start__copy" align="start" gap="5">
    <CStack gap="2">
      <CText eyebrow>S3-compatible object storage</CText>
      <CTitle class="start__title" :level="1" size="display">Clyso Enterprise Storage</CTitle>
    </CStack>
    <CText tag="p" size="lg" tone="muted">One platform for all your data.</CText>
    <CSpace gap="3">
      <CButton variant="solid" size="lg" href="/console">Open the console</CButton>
      <CButton size="lg" href="/docs">Read the docs</CButton>
    </CSpace>
  </CStack>
</div>`,
  playgroundScript: `import { CButton, CCoverPage, CSpace, CStack, CText, CTitle } from '@clyso/ui-kit';`,
  frames: [
    {
      title: 'Start page',
      description:
        "The defaults: the CLYSO wordmark in the header, a plain `CFooter` at the foot. The content is two halves, its block in the middle of the left one, clear of the waves: a line above, the product's name as the page's `h1`, broken to a column, a line under it, the next steps. The block is as wide as its words, so it stands in the middle at any width; on a phone it takes the column. In high contrast the waves are lines across the right of the window, and the words keep clear of them. Move the pointer over the frame: a light follows it across the waves.",
      height: 760,
      query: 'example=basic&breakpoint=600',
      code: coverBasicSource,
    },
    {
      title: 'Header and footer',
      description:
        "`brand` replaces the header's logo, `end` fills its end: links, hidden on a phone (its `mobile`), and a `CThemePicker`. `footer` puts a `CFooter` with the app's links and meta in place of the plain one; the waves sink into the ground above it, so its small words stay readable.",
      height: 820,
      query: 'example=branded&breakpoint=600',
      code: coverBrandedSource,
    },
    {
      title: 'Phone',
      description:
        'Below `breakpoint` (768 by default) the header sticks, the footer stacks, and the waves are a band across the top of the page: the content starts where they have faded. Scroll inside the frame.',
      width: 390,
      height: 760,
      query: 'example=branded',
    },
    {
      title: 'In the middle',
      description:
        'A block that stands in the middle, a first-run welcome here: the `CStack` centres a `CCard` both ways. Words in the middle stand on a card, whose ground keeps the waves from behind them: in high contrast the waves are lines.',
      height: 640,
      query: 'example=first-run&breakpoint=600',
      code: coverFirstRunSource,
    },
    {
      title: 'Waves at the foot on a phone',
      description:
        '`mobileWaves="bottom"`: on a phone the band of waves goes behind the footer, and the top is free for content that fills it, a form or a block in the middle. `CSignInPage` does this.',
      width: 390,
      height: 760,
      query: 'example=first-run',
    },
  ],
  examples: [],
};
