/** The copy button's look: as `CButton`'s, the three a copy button takes. */
export const COPY_BUTTON_VARIANTS = ['tertiary', 'secondary', 'ghost'] as const;

export type CopyButtonVariant = (typeof COPY_BUTTON_VARIANTS)[number];
