import { CCoverPage } from '../../src';
import coverBasicSource from './live/CoverBasic.vue?raw';
import coverBrandedSource from './live/CoverBranded.vue?raw';
import coverFirstRunSource from './live/CoverFirstRun.vue?raw';
import type { ComponentDemo } from '../types';

export const cCoverPageDemo: ComponentDemo = {
  name: 'CCoverPage',
  summary:
    "A cover page is a full-window page without the app's side menu, for a product's start page or a first-run welcome. It has a small header at the top, a footer at the bottom, and the design system's waves in the background. Render it instead of the app's `CLayout` on its route. Put the page's content in the default slot: it fills the space between the header and the footer, and you place your content in it, either on the left, where the waves leave room for text, or in the middle. The `brand` and `end` slots fill the header, and the `footer` slot replaces the footer. The waves drift slowly and catch a light that follows the pointer; they stand still when the user has turned motion off, and are drawn as outlines in the high-contrast theme. For a sign-in screen, use `CSignInPage`, which is a cover page with a card in the middle.",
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
        "With the defaults, the header shows the CLYSO wordmark, and a plain `CFooter` sits at the bottom. The content is split into two halves, with the text block in the middle of the left half, away from the waves. The block holds a small line above, the product's name as the page's `h1` (broken into a narrow column), a line under it and the next steps. The block is only as wide as its text, so it stays centred in its half at any width; on a phone it fills the column. In the high-contrast theme the waves are lines across the right of the window, and the text stays clear of them. Move the pointer over the frame to see a light follow it across the waves.",
      height: 760,
      query: 'example=basic&breakpoint=600',
      code: coverBasicSource,
    },
    {
      title: 'Header and footer',
      description:
        "The `brand` slot replaces the logo in the header. The `end` slot fills the right end of the header: here with links, which are hidden on a phone (the slot's `mobile` value tells you when), and a `CThemePicker`. The `footer` slot replaces the plain footer, here with a `CFooter` that has the app's links and details. The waves fade out above the footer, so its small text stays readable.",
      height: 820,
      query: 'example=branded&breakpoint=600',
      code: coverBrandedSource,
    },
    {
      title: 'Phone',
      description:
        'When the window is narrower than `breakpoint` (768 px by default), the page switches to its phone layout. The header stays at the top while the page scrolls, the parts of the footer stack, and the waves become a band across the top of the page; the content starts where they fade out. Scroll inside the frame to see it.',
      width: 390,
      height: 760,
      query: 'example=branded',
    },
    {
      title: 'Content in the middle',
      description:
        'Content can also stand in the middle of the page, like this first-run welcome: a `CStack` centres a `CCard` both ways. Text in the middle must stand on a card, because the card’s background keeps the waves out from behind it. This matters most in the high-contrast theme, where the waves are lines.',
      height: 640,
      query: 'example=first-run&breakpoint=600',
      code: coverFirstRunSource,
    },
    {
      title: 'Waves at the foot on a phone',
      description:
        'With `mobileWaves="bottom"`, the band of waves on a phone moves behind the footer, which leaves the top free for content that fills it, such as a form or a block in the middle. `CSignInPage` works this way.',
      width: 390,
      height: 760,
      query: 'example=first-run',
    },
  ],
  examples: [],
};
