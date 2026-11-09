// The design system declares Noto Sans as seven TTF files (4.2 MB) that the
// kit does not ship: src/tokens/fonts.css declares the same faces as woff2
// subsets. Those TTF faces are taken out of the vendored colors_and_type.css
// on its way into the page and into dist. The vendored file itself stays a
// verbatim copy (see src/tokens/VENDORED.md). Left in, a character outside
// the woff2 subsets (an arrow, ⌘) falls through to a TTF the server does not
// have: a failed request and a decode warning on every page that shows one.

const VENDORED = 'colors_and_type.css';

/** `@font-face` blocks whose source is a `.ttf`, removed from CSS text. */
export function dropTtfFaces(css) {
  return css.replace(/@font-face\s*\{[^}]*\.ttf[^}]*\}\s*/g, '');
}

/** The same, as a PostCSS plugin for the dev server and the build. */
export function dropTtfFacesPlugin() {
  return {
    postcssPlugin: 'drop-ttf-faces',
    Once(root) {
      root.walkAtRules('font-face', (rule) => {
        const file = rule.source?.input.file ?? '';

        if (file.endsWith(VENDORED) && rule.toString().includes('.ttf')) {
          rule.remove();
        }
      });
    },
  };
}
