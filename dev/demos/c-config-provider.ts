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
    'The theme and the density of everything inside it. One wraps the whole app, in `App.vue`, with no props: it puts `data-theme` and `data-density` on `<html>`, so modals, drawers, tooltips and toasts, which render outside the app’s tree, follow too, and it restores the visitor’s stored choice or follows the system. `useTheme()` / `useDensity()` change them from anywhere; `CThemePicker` and `CDensityPicker` are the header buttons that do. A second provider with `target="self"` gives one part of a page a theme or a density of its own. Every app needs exactly one at its root, as the guide The app shell shows; without props it is the visitor’s theme and density, and setting `theme` or `density` there fixes them for the whole app, which is rarely wanted.',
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
        '`target="self"` puts the attributes on the provider’s own element (`as` names it, a `div` by default), so only what is inside takes its `theme`: a dark preview on a light page, or a widget embedded where the host page’s `<html>` is not yours to touch. Switch the panel’s theme; the page around it keeps its own. What floats out of the panel — the select’s list, a tooltip, a modal or a drawer opened from inside — opens inside it too, so it takes the panel’s theme. A provider that only sets `density` keeps the ground it sits on.',
      items: [],
      live: { component: ConfigScoped, source: configScopedSource },
    },
    {
      title: 'A part of the page in another density',
      description:
        'The same for `density`: the controls inside size by the provider’s, the page by its own. A `compact` table in a `cozy` app, a `comfortable` sign-in form.',
      items: [],
      live: { component: ConfigDensity, source: configDensitySource },
    },
  ],
};
