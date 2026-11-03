import { CLogo } from '../../src';
import type { ComponentDemo } from '../types';

export const cLogoDemo: ComponentDemo = {
  name: 'CLogo',
  summary:
    "The brand at the start of the header: the CLYSO wordmark, a rule and the product's short name. Any part may be absent. With `to` or `href` it leads home.",
  component: CLogo,
  examples: [
    {
      title: 'CLYSO and a product',
      description:
        "The wordmark small and grey, a rule, the product's short name in capitals in the display face. A 24 px product mark can go before the name (`mark` slot). Below 360 px the name stands alone.",
      items: [{ props: { product: 'CES' } }],
    },
    {
      title: 'The product alone',
      description:
        '`:wordmark="false"`: the product\'s name without the CLYSO wordmark.',
      items: [{ props: { product: 'CES', wordmark: false } }],
    },
    {
      title: 'CLYSO alone',
      description:
        'Without a product the wordmark stands larger, in the brand colour: navy on light, lime on dark, white in high contrast.',
      items: [{ props: {} }],
    },
  ],
};
