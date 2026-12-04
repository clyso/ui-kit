export default {
  // Vendored from the design system — copied verbatim, never hand-edited,
  // so our rules must not apply to it. See src/tokens/VENDORED.md.
  ignoreFiles: ['src/tokens/colors_and_type.css'],
  extends: ['stylelint-config-recommended'],
  overrides: [
    {
      files: ['**/*.vue'],
      customSyntax: 'postcss-html',
    },
    {
      // A component takes its sizes from the scales or from its own tokens
      // in src/tokens/components.css, never a pixel literal. Zero stays (a
      // calc() needs `0px`), and so do the conditions of @media and
      // @container, which are not declarations and take no variable.
      files: ['src/components/**/*.{vue,css}'],
      rules: {
        'declaration-property-value-disallowed-list': [
          {
            '/.*/': [/(?<![\w.#])-?(?:\d*\.)?\d*[1-9]\d*(?:\.\d+)?px(?![\w-])/],
          },
          {
            message: (property, value) =>
              `A pixel literal in "${property}: ${value}": take a scale (--space-*, --bw-*, --radius-*, --ico-*, --fs-*, --d-*, --focus-ring-*) or a component token from src/tokens/components.css`,
          },
        ],
      },
    },
  ],
  rules: {
    'no-descending-specificity': null,
    'at-rule-empty-line-before': null,
    'custom-property-empty-line-before': null,
    'declaration-empty-line-before': null,
    'max-nesting-depth': null,
    'value-keyword-case': null,
    'color-hex-length': ['long'],
    'color-named': 'never',
    'declaration-block-single-line-max-declarations': [0],
    'selector-max-compound-selectors': 4,
    'selector-class-pattern': null,
    'media-feature-name-no-unknown': null,
    'rule-empty-line-before': [
      'always-multi-line',
      {
        except: ['first-nested'],
        ignore: ['after-comment'],
      },
    ],
    'selector-pseudo-class-no-unknown': [
      true,
      {
        // Vue SFC selectors, not real CSS.
        ignorePseudoClasses: ['deep', 'slotted', 'global'],
      },
    ],
    'selector-pseudo-element-no-unknown': [
      true,
      {
        ignorePseudoElements: ['v-deep'],
      },
    ],
  },
};
