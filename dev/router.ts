// Hash routing, twenty lines instead of a dependency. `#/CButton` selects the
// component page; anything else is the start page.
import { ref } from 'vue';

function readHash(): string {
  return window.location.hash.replace(/^#\/?/, '');
}

export const route = ref(readHash());

window.addEventListener('hashchange', () => {
  route.value = readHash();
});

export function navigate(name: string): void {
  window.location.hash = `#/${name}`;
}
