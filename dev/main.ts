import { createApp, h } from 'vue';
import '../src/styles/index.css';
import {
  CConfigProvider,
  DENSITIES,
  THEMES,
  setDensity,
  setTheme,
  type Density,
  type Theme,
} from '../src';
import App from './App.vue';
import { createDemoRouter } from './demo-router';
import { language, locale } from './i18n/language';
import { PREVIEWS } from './registry';

// `?theme=dark&density=compact` — so a screenshot or a shared link opens in the
// state it is meant to show, instead of whatever the last visit left behind.
const params = new URLSearchParams(window.location.search);
const theme = params.get('theme');
const density = params.get('density');

// `?lang=de` too: a preview frame shows the page's language.
const lang = params.get('lang');

if (lang) {
  language.value = lang;
}

if (THEMES.includes(theme as Theme)) {
  setTheme(theme as Theme);
}

if (DENSITIES.includes(density as Density)) {
  setDensity(density as Density);
}

// `?preview=CLayout` renders that component's whole-screen preview alone,
// for the frames on its playground page.
const preview = PREVIEWS[params.get('preview') ?? ''];

if (preview) {
  // Menus link with `to`, so the preview runs a router of its own, in memory:
  // the playground's address stays as it is.
  const router = createDemoRouter(params.get('path') ?? '/clusters');

  createApp({
    render: () =>
      h(
        CConfigProvider,
        { locale: locale.value },
        { default: () => h(preview) },
      ),
  })
    .use(router)
    .mount('#app');
} else {
  // Applied once: the user's own pick, stored, wins on the next reload.
  if (theme || density) {
    params.delete('theme');
    params.delete('density');
    const query = params.toString();

    history.replaceState(
      history.state,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
    );
  }

  createApp(App).use(createDemoRouter()).mount('#app');
}
