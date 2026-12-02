// The vendored colors_and_type.css declares fonts the kit does not ship:
//
// - Noto Sans as seven TTF files (4.2 MB): src/tokens/fonts.css declares the
//   same faces as woff2 subsets. Left in, a character outside the subsets
//   (an arrow, ⌘) falls through to a TTF the server does not have: a failed
//   request and a decode warning on every page that shows one.
// - NeueMachina, a paid font that may not be given away: an app with a
//   licence declares it itself (docs/theming.md, "The heading font"). Left
//   in, every page asks for a file that is not there.
//
// Those faces are taken out on the way into the page and into dist. The
// vendored file itself stays a verbatim copy (see src/tokens/VENDORED.md).

const VENDORED = 'colors_and_type.css';

// A face whose source is one of these.
const UNSHIPPED = /\.ttf\b|NeueMachina\.woff2/;

/** The faces the kit does not ship, removed from CSS text. */
export function dropUnshippedFaces(css) {
  return css.replace(/@font-face\s*\{[^}]*\}\s*/g, (face) =>
    UNSHIPPED.test(face) ? '' : face,
  );
}

/** The same, as a PostCSS plugin for the dev server and the build. */
export function dropUnshippedFacesPlugin() {
  return {
    postcssPlugin: 'drop-unshipped-faces',
    Once(root) {
      root.walkAtRules('font-face', (rule) => {
        const file = rule.source?.input.file ?? '';

        if (file.endsWith(VENDORED) && UNSHIPPED.test(rule.toString())) {
          rule.remove();
        }
      });
    },
  };
}
