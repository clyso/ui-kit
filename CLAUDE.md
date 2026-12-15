# CLAUDE.md

**Read `DEVELOPMENT.md` first.** It holds the pipeline for a component, the
definition of done and the pitfalls. This file is only what you are most
likely to get wrong.

## Where you are

This repository is v2 of `@clyso/ui-kit`. v1 lives in `clyso/clyso-ui-kit`,
wraps Naive UI and is being replaced. Do not copy patterns from it: its
`CButton` passes 30 Naive UI props straight through, and undoing exactly that
is why v2 exists.

## The owner's rules (read before any task, and pass them to every agent)

- **Do only what the owner asked.** Review reports, agents' findings and
  "nice to have" ideas are material, not tasks: list them for the owner in
  one line each and wait for a yes. No new props, refactors or extra
  examples on your own.
- **Never an example in another language.** Translation is shown by the
  language switch at the right of the playground's header, which
  translates the whole playground; no example, demo or test carries
  other-language text.
- **Every word a component shows or reads out comes from the locale**
  (`src/i18n/`, `docs/languages.md`): a section per component in
  `src/i18n/en/`, the prop that names it an override left `undefined` by
  default. No English default written into a component.
- **Everything is translated into every language, in the same change.** A
  new or changed component, example, API description, playground word or
  guide is written in English and in every language of `src/i18n/lang/`
  (where each part goes: `DEVELOPMENT.md`, step 8). Never "English now,
  translations later".
- **A changed text is changed in every language at once.** When an
  English text changes — a summary, an example's title or text, a prop's
  description, a word in the locale, a line of a guide or the changelog —
  its translation in every `src/i18n/lang/<code>.ts`, `dev/i18n/<code>/` and
  `docs/i18n/<code>/` is rewritten in the same change. JSDoc itself stays
  English; its translations are the API tables in `dev/i18n/<code>/api.json`.
  The tests catch only a missing key, not a stale translation: an old
  translation of a changed text is a bug.

## Empty states

Every empty state, in the kit and in every app built on it, is a `CResult`:
a chart, a tree, a list, a log, a dropdown, a table, a page. Never a bare line
of text. It has an icon and a title; a button goes in its `#actions` only when
there is something to add, otherwise none. Its `size` fits the height of the
block it stands in: a short block takes a small result, a whole page `lg`. A
component's own empty text (`emptyText`) is that result's title; its `#empty`
slot replaces the whole result.

## Before writing code

Present the plan first — the files you will add or change, the design decisions,
the open questions — and wait. Do not edit files to "get started".

## The three things that break silently

- **JSDoc on every prop.** `COMPONENTS.md`, `docs/components/` and `llms.txt`
  are generated from it, and they are how a consuming project's Claude learns
  the API.
- **`yarn docs:components`** after any API change. `yarn lint` fails while the
  index is stale; nothing regenerates it for you.
- **Docs that describe the code.** An API or behaviour change updates, in the
  same change, everything that describes it: the JSDoc, the component's
  `usage.md`, the guides in `docs/`, the demo and its prose. `yarn lint`,
  `yarn test` and `yarn build` catch a wrong name, value or type; what the
  text says the component does, reread yourself.

## Reuse, never copy

No copy-paste and no crutches. A style, an animation or a behaviour that a
kit component already has is reused from that component, never copied into
another. When the component does not fit (a `div` root where only inline
content is allowed), make it flexible — a prop, a slot, a token — and use it.

## The layer rule

Colours reach a component only through its component tokens (`--btn-*`, in
`src/tokens/components.css`): never a semantic colour (`--fg-1`, `--accent`)
or a palette step in a component. Sizes come straight from the scales: the
density (`--d-*`, text sizes included), spacing (`--space-*`), radii
(`--radius-*`), fonts (`--font-*`), icons (`--ico-*`) and borders (`--bw-*`).
Writing `[data-theme='dark'] .c-thing` means the value belongs in
`components.css`.

`src/tokens/colors_and_type.css` is vendored — never edit it.

## Things that open in place

Anything that opens and closes in the flow of the page — a field's message, a
"Show details" block, a panel under a toggle, the playground's code and props,
the phone header's sheet — appears through `CCollapseTransition`, never a bare
`v-if`: the height slides, so what is below moves instead of jumping. Floating
things (a dropdown, a tooltip, a modal) are not in the flow and use their own
motion.

## The changelog

`CHANGELOG.md`, written as Naive UI writes its own. Updated in the same
change as the code, and translated like a guide (`docs/i18n/<code>/changelog.md`).

- Newest version first: `## 2.0.0-alpha.3`, then the date in backticks on
  its own line (`` `unreleased` `` until the tag), then `### Breaking Changes`,
  `### Features`, `### Fixes` — only the ones that have lines.
- One line per change, one short sentence, starting with the component:
  "`CSelect` adds `remote` and the `search` event.", "Add `CPlayer`.",
  "`CInput` keeps IME composition." Several props of one component go on
  one line.
- No explanations: not how to use it, not why, not what it looks like.
  That is the component's page and its JSDoc.
- Only what an app using the package sees: components, props, events,
  slots, exports, tokens, icons. Not the playground, guides, tests, CI or
  refactors.
- A breaking change says what was removed or renamed and what to use
  instead, in the same line.

## Commits

Conventional Commits, `git commit -s`.

Everything written into this repository is English, whatever the language of the
conversation.
