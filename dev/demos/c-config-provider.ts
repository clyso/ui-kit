import { CConfigProvider } from '../../src';
import ConfigProviderScene from './live/ConfigProviderScene.vue';
import ConfigDensity from './live/ConfigDensity.vue';
import ConfigFromCode from './live/ConfigFromCode.vue';
import configFromCodeSource from './live/ConfigFromCode.vue?raw';
import configDensitySource from './live/ConfigDensity.vue?raw';
import ConfigScoped from './live/ConfigScoped.vue';
import configScopedSource from './live/ConfigScoped.vue?raw';
import type { ComponentDemo } from '../types';

export const cConfigProviderDemo: ComponentDemo = {
  name: 'CConfigProvider',
  summary:
    'The theme and the density of everything inside it. Every app needs exactly one at its root, in `App.vue`, with no props (see the guide The app shell): modals, drawers, tooltips and toasts follow it too, and it takes the visitor’s stored choice or follows the system. `useTheme()` / `useDensity()` change them from anywhere; `CThemePicker` and `CDensityPicker` are the header buttons that do. A second provider with `target="self"` gives one part of a page a theme or a density of its own. Setting `theme` or `density` on the root provider fixes them for the whole app, which is rarely wanted.',
  component: CConfigProvider,
  scene: ConfigProviderScene,
  slotCode:
    '<CField label="City"><CSelect v-model="city" :options="cities" /></CField>\n<CSwitch v-model="versioning">Keep previous versions</CSwitch>\n<CButton variant="primary">Save</CButton>',
  playgroundProps: { target: 'self', theme: 'dark', density: 'cozy' },
  examples: [
    {
      title: 'Changing them from code',
      description:
        '`useTheme()` and `useDensity()` read and set the page’s theme and density from any component, a settings page or a store. `setTheme` and `setDensity` are remembered for the next visit; `resetTheme` forgets the choice and follows the system again. These buttons change this whole playground. Inside a scoped provider the two read the scope’s values.',
      items: [],
      live: { component: ConfigFromCode, source: configFromCodeSource },
    },
    {
      title: 'A part of the page in another theme',
      description:
        'With `target="self"` only what is inside the provider takes its `theme`: a dark preview on a light page, or a widget embedded in a page whose `<html>` is not yours. `as` names its element, a `div` by default. Switch the panel’s theme; the page around it keeps its own. What opens from inside — a select’s list, a tooltip, a modal, a drawer — takes the panel’s theme too.',
      items: [],
      live: { component: ConfigScoped, source: configScopedSource },
    },
    {
      title: 'A part of the page in another density',
      description:
        'The same for `density`: here an input and a button in `compact`, `cozy` and `comfortable`, while the page keeps its own. Use it for a `compact` table in a `cozy` app, or a `comfortable` sign-in form.',
      items: [],
      live: { component: ConfigDensity, source: configDensitySource },
    },
  ],
};
