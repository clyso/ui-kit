/** The colourways of the greeting banner's wave art. */
export const GREETING_COLORS = ['blue', 'green', 'grey'] as const;

export type GreetingColor = (typeof GREETING_COLORS)[number];
