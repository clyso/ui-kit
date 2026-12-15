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
    'The config provider sets the colour theme, the density and the language of the kit for everything inside it. Every app needs exactly one, at its root in `App.vue`, usually with no props (see the guide The app shell). It applies the theme and the density the visitor chose before; when there is no stored choice, the theme follows the system setting. Modals, drawers, tooltips and toasts follow it too. To change the theme or the density from code, call `useTheme()` or `useDensity()` in any component; `CThemePicker` and `CDensityPicker` are ready-made header buttons that do this. `locale` sets the language of the kit’s own words, such as button texts and empty states. To give one part of a page its own theme or density, wrap it in a second provider with `target="self"`. Setting `theme` or `density` on the root provider fixes them for the whole app, which is rarely what you want.',
  component: CConfigProvider,
  scene: ConfigProviderScene,
  slotCode:
    '<CField label="City"><CSelect v-model="city" :options="cities" /></CField>\n<CSwitch v-model="versioning">Keep previous versions</CSwitch>\n<CButton variant="solid">Save</CButton>',
  playgroundProps: { target: 'self', theme: 'dark', density: 'cozy' },
  examples: [
    {
      title: 'Changing the theme and density from code',
      description:
        '`useTheme()` and `useDensity()` read and set the theme and the density of the page from any component, for example a settings page, or from a store. A value set with `setTheme` or `setDensity` is remembered for the next visit; `resetTheme` forgets the choice, and the theme follows the system again. The buttons here change this whole playground. Inside a scoped provider, `theme` and `density` give the values of that provider.',
      items: [],
      live: { component: ConfigFromCode, source: configFromCodeSource },
    },
    {
      title: 'A part of the page in another theme',
      description:
        'With `target="self"`, only the content of the provider takes its `theme`. Use it for a dark preview on a light page, or for a widget embedded in a page whose `<html>` element you do not control. `tag` sets the provider’s element, a `div` by default. Switch the theme of the panel here: the page around it keeps its own. Everything that opens from inside the panel, such as the list of a select, a tooltip, a modal or a drawer, takes the panel’s theme too.',
      items: [],
      live: { component: ConfigScoped, source: configScopedSource },
    },
    {
      title: 'A part of the page in another density',
      description:
        '`density` works the same way: here an input and a button are shown in `compact`, `cozy` and `comfortable`, while the page keeps its own density. Use it for a `compact` table in a `cozy` app, or for a `comfortable` sign-in form.',
      items: [],
      live: { component: ConfigDensity, source: configDensitySource },
    },
  ],
};
