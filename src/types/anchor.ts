/** One entry of `CAnchor`: a section of the page. */
export interface AnchorItem {
  /** The `id` of the section's heading, or of the section element itself. */
  id: string;

  /** The text of the entry: the heading's text, or a shorter version of it. */
  title: string;

  /** The subsections of this section, shown one level deeper. Only one level of nesting is supported. */
  children?: Omit<AnchorItem, 'children'>[];
}
