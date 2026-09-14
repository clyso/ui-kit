# CLAUDE.md

**Read `DEVELOPMENT.md` first.** It holds the pipeline for a component, the
definition of done, the status table and the pitfalls. This file is only what
you are most likely to get wrong.

## Where you are

`v2/` is its own project — own `package.json`, own `node_modules`, own lockfile.
Run every command from here, never from the repository root, which holds v1.

v1 (root `src/`) wraps Naive UI and is being replaced. Do not copy patterns from
it: its `CButton` passes 30 Naive UI props straight through, and undoing exactly
that is why v2 exists.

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

## The layer rule

Components read component tokens (`--btn-*`, in `src/tokens/components.css`) and
the density scale (`--d-*`). Never semantic tokens, never primitives. Writing
`[data-theme='dark'] .c-thing` means the value belongs in `components.css`.

`src/tokens/colors_and_type.css` is vendored — never edit it.

## Commits

`chore(v2):` or `docs(v2):` — never `feat` and never `fix`. Both trigger the
root semantic-release, which would publish a new **v1** from v2 work.
Conventional Commits, `git commit -s`.

Everything written into this repository is English, whatever the language of the
conversation.
