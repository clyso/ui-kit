// Path routing, a few lines instead of a dependency: `/CButton` is the
// component page, `/guide/icons` a guide, `/` the start page. The hash is the
// page's own: `/CButton#sizes` opens the page at that section. The server
// answers every path with index.html (Vite's dev server does; a host serving
// the built playground needs the same fallback: GitHub Pages gets a 404.html).
// The playground may live under a folder (`/ui-kit/` on GitHub Pages): every
// address starts with the build's base, and a route is read after it.
import { nextTick, ref } from 'vue';
import { BASE, href } from './base';

export { href };

function readPath(): string {
  const path = window.location.pathname;
  const own = path.startsWith(BASE) ? path.slice(BASE.length) : path;

  return decodeURIComponent(own.replace(/^\/+|\/+$/g, ''));
}

export const route = ref(readPath());

// After a page is drawn: to its section when the address names one, else to
// its top.
function settle(): void {
  void nextTick(() =>
    requestAnimationFrame(() => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;

      if (target) {
        target.scrollIntoView();
      } else {
        window.scrollTo(0, 0);
      }
    }),
  );
}

function follow(): void {
  const next = readPath();

  if (next !== route.value) {
    route.value = next;
    settle();
  }
}

window.addEventListener('popstate', follow);

// The page opened by its address goes to the section the address names.
if (window.location.hash) {
  settle();
}

export function navigate(path: string): void {
  history.pushState(null, '', href(path));
  follow();
}

// A plain link inside the playground changes the page without a reload. A
// link the page has handled (a RouterLink), one opened in a new tab or
// window, a download, another site, or a section of this same page is left
// to the browser.
document.addEventListener('click', (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  const link = (event.target as Element | null)?.closest?.('a[href]');

  if (
    !(link instanceof HTMLAnchorElement) ||
    (link.target && link.target !== '_self') ||
    link.hasAttribute('download')
  ) {
    return;
  }

  const url = new URL(link.href);

  // Another site, or this one outside the playground's folder.
  if (url.origin !== window.location.origin || !url.pathname.startsWith(BASE)) {
    return;
  }

  if (url.pathname === window.location.pathname && url.hash) {
    return;
  }

  event.preventDefault();

  // Already there (a menu that navigated on its own click): no second step
  // in the history.
  if (
    url.pathname + url.search ===
    window.location.pathname + window.location.search
  ) {
    return;
  }

  history.pushState(null, '', url.pathname + url.search + url.hash);
  follow();
});
