import { createApp } from 'vue';
import '../src/styles/index.css';
import {
  DENSITIES,
  THEMES,
  setDensity,
  setTheme,
  type Density,
  type Theme,
} from '../src';
import App from './App.vue';

// `?theme=dark&density=compact` — so a screenshot or a shared link opens in the
// state it is meant to show, instead of whatever the last visit left behind.
const params = new URLSearchParams(window.location.search);
const theme = params.get('theme');
const density = params.get('density');

if (THEMES.includes(theme as Theme)) {
  setTheme(theme as Theme);
}

if (DENSITIES.includes(density as Density)) {
  setDensity(density as Density);
}

createApp(App).mount('#app');
