// What already takes the focus and reads its whole content out: a tab stop
// of its own inside it would be a control inside a control.
const CONTROL = [
  'a[href]',
  'button',
  'label',
  'summary',
  '[role="button"]',
  '[role="link"]',
  '[role="menuitem"]',
  '[role="menuitemcheckbox"]',
  '[role="menuitemradio"]',
  '[role="option"]',
  '[role="tab"]',
  '[role="treeitem"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
].join(', ');

/**
 * Whether `element` sits inside a link, a button or another control, or
 * inside a part hidden from assistive technology (`aria-hidden`, a chart's
 * drawn legend): there a tab stop would land on something not announced.
 */
export function insideControl(element: Element | null | undefined): boolean {
  const parent = element?.parentElement;

  return (
    !!parent?.closest(CONTROL) || !!parent?.closest('[aria-hidden="true"]')
  );
}
