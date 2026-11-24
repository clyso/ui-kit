# CLAUDE.md

**Read `DEVELOPMENT.md` first.** It holds the pipeline for a component, the
definition of done, the status table and the pitfalls. This file is only what
you are most likely to get wrong.

## Where you are

This repository is v2 of `@clyso/ui-kit`. v1 lives in `clyso/clyso-ui-kit`,
wraps Naive UI and is being replaced. Do not copy patterns from it: its
`CButton` passes 30 Naive UI props straight through, and undoing exactly that
is why v2 exists.

## Before writing code

Present the plan first — the files you will add or change, the design decisions,
the open questions — and wait. Do not edit files to "get started".

## The three things that break silently

- **JSDoc on every prop.** `COMPONENTS.md` is generated from it, and that file
  is how a consuming project's Claude learns the API.
- **`yarn docs:components`** after any API change. `yarn lint` fails while the
  index is stale; nothing regenerates it for you.
- **The status table in `DEVELOPMENT.md` §5** is updated when a component lands,
  and design-system questions go to §6 — never into a code comment.

## Reuse, never copy

No copy-paste and no crutches. A style, an animation or a behaviour that a
kit component already has is reused from that component, never copied into
another. When the component does not fit (a `div` root where only inline
content is allowed), make it flexible — a prop, a slot, a token — and use it.

## The layer rule

Components read component tokens (`--btn-*`, in `src/tokens/components.css`) and
the density scale (`--d-*`). Never semantic tokens, never primitives. Writing
`[data-theme='dark'] .c-thing` means the value belongs in `components.css`.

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
