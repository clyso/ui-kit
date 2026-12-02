/**
 * A component's name for people: no `C`, words apart — `CInputNumber` is
 * "Input Number". The `C` belongs to the code.
 */
const NAMES: Record<string, string> = {
  // The zone heads the page of the three upload parts.
  CUploadDrop: 'Upload',
};

export function displayName(name: string): string {
  return (
    NAMES[name] ??
    name.replace(/^C(?=[A-Z])/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2')
  );
}

/** An id for a heading of a page: "Labels on top" → "labels-on-top". */
export function slugOf(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
