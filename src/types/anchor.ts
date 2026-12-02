/** One entry of `CAnchor`: a section of the page. */
export interface AnchorItem {
  /** The `id` of the section's heading (or of the section itself). */
  id: string;

  /** What the entry says: the heading's text, or a shorter one. */
  title: string;

  /** The sections under it, one level deeper; the list goes no deeper. */
  children?: Omit<AnchorItem, 'children'>[];
}
