/** The look of a copy button: three of the `CButton` variants. */
export const COPY_BUTTON_VARIANTS = ['soft', 'outline', 'ghost'] as const;

export type CopyButtonVariant = (typeof COPY_BUTTON_VARIANTS)[number];
