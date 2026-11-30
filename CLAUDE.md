# CLAUDE.md

**Read `DEVELOPMENT.md` first.** It holds the pipeline for a component, the
definition of done and the pitfalls. Where each component stands is in
the status notes, the design system's open questions in the design-system notes: look
things up there, they are not read whole. This file is only what you are most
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
- **Never an example in another language.** Translation will be shown by a
  language switch at the top of the playground that translates the whole
  page; no example, demo or test carries other-language text.
- **Temporary — until the owner starts the translation stage:** translations
  come last, for the whole kit at once. Until then nothing language-related:
  no new `labels` objects, `*Label` props or locale work. Renaming by the
  naming dictionary (`docs/api-conventions.md`) is allowed, and so is a text
  accessibility needs (what a screen reader hears, how to leave a terminal):
  add it now, in English, replaceable as the component's other words are
  (owner, 2026-11-30).
  The owner removes this line when that stage starts.

## The backlog

the backlog notes lists what was left for a later version. Add an item there the
moment something is deferred. When a change builds a backlog item, remove it
in the same change. Before a commit, check the backlog against what the
commit builds, so nothing done stays listed.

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

## The four things that break silently

- **JSDoc on every prop.** `COMPONENTS.md`, `docs/components/` and `llms.txt`
  are generated from it, and they are how a consuming project's Claude learns
  the API.
- **`yarn docs:components`** after any API change. `yarn lint` fails while the
  index is stale; nothing regenerates it for you.
- **The status table in the status notes** is updated when a component lands, and
  design-system questions go to the design-system notes — never into a code comment.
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

## Commits

Conventional Commits, `git commit -s`.

Everything written into this repository is English, whatever the language of the
conversation.
