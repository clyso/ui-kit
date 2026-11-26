import { afterEach, describe, expect, it } from 'vitest';
import { keepFocusPast, tabbables } from '../focus';
import { dialogFocusDelegate } from '../overlay';

function page(markup: string): HTMLElement {
  const root = document.createElement('div');

  root.innerHTML = markup;
  document.body.append(root);

  return root;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('focus helpers', () => {
  it('lists only the controls Tab reaches', () => {
    const root = page(`
      <button>One</button>
      <button disabled>Off</button>
      <a>No href</a>
      <span tabindex="-1">Script only</span>
      <div hidden><button>Hidden</button></div>
      <input type="hidden">
      <a href="#">Two</a>
    `);

    expect(tabbables(root).map((element) => element.textContent)).toEqual([
      'One',
      'Two',
    ]);
  });

  it('moves the focus on to the next control before a part goes', () => {
    const root = page(`
      <button>Before</button>
      <div id="leaving"><button>Close</button></div>
      <button>After</button>
    `);
    const leaving = root.querySelector('#leaving');

    (leaving!.querySelector('button') as HTMLElement).focus();
    keepFocusPast(leaving);

    expect(document.activeElement?.textContent).toBe('After');
  });

  it('never opens a dialog on its resize edge', () => {
    const root = page(`
      <dialog><p>Text</p><div role="separator" tabindex="0"></div></dialog>
    `);

    expect(dialogFocusDelegate(root.querySelector('dialog')!)).toBeNull();
  });

  it('keeps the focus inside the layer that has the page', () => {
    const root = page(`
      <div id="drawer"><button>In the drawer</button></div>
      <div id="leaving"><button>Close</button></div>
      <button>Under the scrim</button>
    `);
    const leaving = root.querySelector<HTMLElement>('#leaving')!;

    leaving.querySelector('button')!.focus();
    keepFocusPast(leaving, root.querySelector('#drawer')!);

    expect(document.activeElement?.textContent).toBe('In the drawer');
  });
});
