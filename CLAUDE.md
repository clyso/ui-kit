# CLAUDE.md

Only what cannot be read off the repository. Commands are in `package.json`;
code style is enforced by the eslint, stylelint and prettier configs.

## Where you are

`v2/` is its own project — own `package.json`, own `node_modules`, own lockfile.
Run every command from here, never from the repository root, which still holds
v1.

v1 (root `src/`) wraps Naive UI and is being replaced. Do not copy patterns from
it. Its `CButton` passes 30 Naive UI props straight through; undoing exactly
that is why v2 exists.

The design system is the source of truth for how anything looks, and it is not
in this repository — it lives in Claude Design. A wrong value gets fixed there,
through its `rfcs/` process, not here.

`MIGRATION_PLAN.md` records what has been decided and why. `CONTRIBUTING.md` has
the definition of done for a component, accessibility included.

## The token layers

Three layers. The boundary between them is the rule that keeps this library
maintainable:

1. **Primitives** — `--clyso-lime`, `--clyso-navy-900`. Components never read
   these.
2. **Semantic** — `--fg-1`, `--primary`, `--space-4`, and the `--d-*` density
   scale. Components read `--d-*` directly; everything else goes through
   layer 3.
3. **Component tokens** — `--btn-primary-bg` and friends, in
   `src/tokens/components.css`. The only file where a theme name appears.

So a component has **one** rule per variant. Writing
`[data-theme='dark'] .c-thing` means the value belongs in `components.css`
instead.

`src/tokens/colors_and_type.css` is vendored from the design system. Never edit
it — `yarn tokens:check` fails if you do. See `src/tokens/VENDORED.md`.

## After every component

Update the **Component inventory** table at the end of `MIGRATION_PLAN.md`: mark the status, and
record any question the design system needs to answer. That table is how the size of the remaining
work stays visible; a component that lands without updating it makes the count wrong.

Comments belong to the design system, not to the implementation. "Spinner looks wrong, ask what
was intended" belongs there; "refactor this later" does not.

## Two things that fail the build if forgotten

- **JSDoc on every prop.** It is not decoration: `COMPONENTS.md` is generated
  from it, and that file is how a consuming project's Claude learns the API.
- **Regenerate the index** with `yarn docs:components` after changing any
  component's API, and commit it. `yarn lint` fails while it is stale. Nothing
  regenerates it for you.

## Two rules with no config to enforce them

- **English only** — code, comments, docs, dev-page labels, script output,
  commit messages. The language of the conversation does not change this.
- **`chore(v2):` for commits**, not `feat`. Until the root `.releaserc` gains a
  `releaseRules` entry ignoring the `v2` scope, a `feat` commit makes
  semantic-release publish a new **v1** release. Conventional Commits,
  `Signed-off-by` via `git commit -s`.

## The mistake to avoid

Where a third-party implementation is used inside a component, its props must
not leak outward. Otherwise that library's version becomes our public API, which
is the exact trap v1 fell into.
