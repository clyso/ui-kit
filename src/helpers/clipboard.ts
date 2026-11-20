// The clipboard API needs a secure page; elsewhere the old way still works.
// The field goes inside `host` when given, not the body: under an open
// modal dialog the body is inert, and nothing in it can be selected.
function copyBySelection(text: string, host?: HTMLElement | null): boolean {
  const field = document.createElement('textarea');
  // Selecting moves the focus into the field: it goes back after.
  const focused = document.activeElement as HTMLElement | null;

  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  (host ?? document.body).append(field);
  field.select();

  const selected = field.selectionEnd - field.selectionStart === text.length;
  const done = selected && document.execCommand('copy');

  field.remove();
  focused?.focus?.({ preventScroll: true });

  return done;
}

/** Puts `text` on the clipboard; `true` when it got there. */
export async function copyText(
  text: string,
  host?: HTMLElement | null,
): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);

      return true;
    }
  } catch {
    // Refused (no permission, the page not focused): try the old way.
  }

  try {
    return copyBySelection(text, host);
  } catch {
    return false;
  }
}
