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

/** Whether `element` sits inside a link, a button or another control. */
export function insideControl(element: Element | null | undefined): boolean {
  return !!element?.parentElement?.closest(CONTROL);
}
