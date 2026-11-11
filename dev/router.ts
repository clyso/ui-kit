// Hash routing, twenty lines instead of a dependency. `#/CButton` selects the
// component page; anything else is the start page.
import { ref } from 'vue';

function readHash(): string {
  return window.location.hash.replace(/^#\/?/, '');
}

export const route = ref(readHash());

window.addEventListener('hashchange', () => {
  const next = readHash();

  // Another page opens at its top, not at the scroll the last one left.
  if (next !== route.value) {
    window.scrollTo(0, 0);
  }

  route.value = next;
});

export function navigate(name: string): void {
  window.location.hash = `#/${name}`;
}
