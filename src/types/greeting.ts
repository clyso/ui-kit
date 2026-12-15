/** The colours of the wave art in `CGreetingBanner`. */
export const GREETING_COLORS = ['blue', 'green', 'grey'] as const;

export type GreetingColor = (typeof GREETING_COLORS)[number];
