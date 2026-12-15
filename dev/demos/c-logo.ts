import { CLogo } from '../../src';
import type { ComponentDemo } from '../types';

export const cLogoDemo: ComponentDemo = {
  name: 'CLogo',
  summary:
    "The logo shows the brand at the start of the app header: the CLYSO wordmark, a thin vertical line and the short name of the product. Use it in the header, or wherever the app needs to show its name. Set the product's name with `product`, and set `wordmark` to `false` to hide the CLYSO wordmark. With `to` or `href`, the logo becomes a link, usually to the app's home page.",
  component: CLogo,
  examples: [
    {
      title: 'CLYSO with a product name',
      description:
        "`product` sets the product's short name, shown after the wordmark. Put a 24 px product icon in the `mark` slot to show it before the name. On screens narrower than 360 px, the wordmark is hidden and only the product's name is shown.",
      items: [{ props: { product: 'CES' } }],
    },
    {
      title: 'Product name only',
      description:
        'With `:wordmark="false"`, only the product\'s name is shown, without the CLYSO wordmark.',
      items: [{ props: { product: 'CES', wordmark: false } }],
    },
    {
      title: 'CLYSO only',
      description: 'Without a `product`, only the CLYSO wordmark is shown.',
      items: [{ props: {} }],
    },
  ],
};
