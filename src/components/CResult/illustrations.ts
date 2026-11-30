// The pictures a result can show, loaded the first time one is shown: they
// are most of a result's weight, and most results show an icon instead.

export type IllustrationName = 'empty' | 'error';

/** One picture, drawn for the light themes and for the dark one. */
export interface Illustration {
  light: string;
  dark: string;
}

const LOADERS: Record<IllustrationName, () => Promise<Illustration>> = {
  empty: async () => {
    const [light, dark] = await Promise.all([
      import('../../assets/illustrations/empty-light.svg'),
      import('../../assets/illustrations/empty-dark.svg'),
    ]);

    return { light: light.default, dark: dark.default };
  },
  error: async () => {
    const [light, dark] = await Promise.all([
      import('../../assets/illustrations/error-light.svg'),
      import('../../assets/illustrations/error-dark.svg'),
    ]);

    return { light: light.default, dark: dark.default };
  },
};

const loaded = new Map<IllustrationName, Illustration>();

/** The picture if it was loaded already, so a result drawn again shows it at once. */
export function loadedIllustration(
  name: IllustrationName,
): Illustration | undefined {
  return loaded.get(name);
}

export async function loadIllustration(
  name: IllustrationName,
): Promise<Illustration> {
  const picture = loaded.get(name) ?? (await LOADERS[name]());

  loaded.set(name, picture);

  return picture;
}
