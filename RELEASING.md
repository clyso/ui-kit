# Releasing

`@clyso/ui-kit` is published to npm by GitHub Actions when a version tag
`v*` is pushed. Nothing else publishes: a merge to `main` checks the code
and updates the playground, and that is all.

## What runs when

| Event                  | Workflow      | What it does                                                                                                                 | npm |
| ---------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------- | --- |
| A pull request         | `ci.yml`      | Lint, types, tokens, unit tests, the library's build; every playground page in a browser                                     | no  |
| A push to `main`       | `ci.yml`      | The same; once they pass, the playground deployed to GitHub Pages                                                            | no  |
| A tag `v2.0.0-alpha.1` | `release.yml` | The tag matches `package.json` and is on `main` (checked first), the same checks, the build, `npm publish`, a GitHub Release | yes |

The playground lives at `https://clyso.github.io/ui-kit/`. To move it to a
domain of its own, set `PLAYGROUND_BASE` to `/` in `ci.yml` and add the
domain in the repository's Pages settings.

The browser check (`yarn test:e2e`) opens every page of the built
playground at 1440 and 390 px: an error in the console, a page wider than
the window or an example drawn empty fails it.

## Releasing a version

A release is the last commit of its branch, merged into `main` by a pull
request with **Rebase and merge** (a pull request of more than 100 commits
with **Create a merge commit**: GitHub rebases 100 at most), and tagged
there.

```bash
# On the release branch, everything else in it already:
npm pkg set version=2.0.0-alpha.1     # sets "version" in package.json
git commit -s -am "chore: release 2.0.0-alpha.1"
git push
```

`npm pkg set` changes only `"version"`. `yarn version` would also write a
`"stableVersion"` field into `package.json` for a pre-release.

Open the pull request to `main` (or let the open one take the commit), wait
for CI, and merge it. The merge makes new commits on `main` (a rebase gives
every commit a new hash), so the tag goes on `main` after the merge:

```bash
git switch main && git pull
git tag v2.0.0-alpha.1
git push origin v2.0.0-alpha.1
```

The Release workflow takes it from there. A few minutes later the version
is on npm and the release is on GitHub. `npm publish` from anywhere else
stops at `prepublishOnly`: the package is published from CI only.

## Versions

[Semantic versioning](https://semver.org): `MAJOR.MINOR.PATCH`.

| Version                      | Means                                                   | npm tag  | `npm install @clyso/ui-kit` gets it |
| ---------------------------- | ------------------------------------------------------- | -------- | ----------------------------------- |
| `2.0.0-alpha.1`, `-alpha.2`… | Early: the API may still change                         | `alpha`  | no: `@clyso/ui-kit@alpha`           |
| `2.0.0-beta.1`               | The API is settling                                     | `beta`   | no: `@clyso/ui-kit@beta`            |
| `2.0.0-rc.1`                 | A candidate for the release                             | `rc`     | no                                  |
| `2.0.0`                      | Stable                                                  | `latest` | yes                                 |
| `2.0.1`                      | Fixes only                                              | `latest` | yes                                 |
| `2.1.0`                      | Something new; nothing that worked breaks               | `latest` | yes                                 |
| `3.0.0`                      | Something that worked breaks: a prop renamed or removed | `latest` | yes; `^2.x` in an app stays on 2    |

A pre-release is named `-alpha.N`, `-beta.N` or `-rc.N`; any other suffix
is refused before anything runs.

An app on a pre-release pins the exact version (`"@clyso/ui-kit":
"2.0.0-alpha.1"`), without `^`: the next alpha may change the API.

The very first publish may also get the `latest` tag, as npm has no other
version to point it at. It moves to `2.0.0` when that is out.

## Release notes

`CHANGELOG.md` is kept with the code (the rules are in `CLAUDE.md`, "The
changelog"). Before the tag, its version's `` `unreleased` `` becomes the date.

GitHub writes them: `gh release create --generate-notes` lists the **pull
requests** merged since the last release, by their titles, and who made
them. Commits pushed straight to `main` are not listed.

So the notes are only as good as the pull request titles. Write a title as
a line for the people who use the kit:

- good: `CProgress shows the percentage over the bar`;
- not: `fix stuff`, `wip`, `review fixes`.

For a release that breaks something, edit the release on GitHub after it is
made (Releases → the release → Edit) and add a **Breaking changes** section
at the top: what changed and what to write instead.

## When something goes wrong

| What happened                                 | Result                                                               | What to do                                                                                  |
| --------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| The tag and `package.json` disagree           | The workflow stops at its first step; nothing is published           | Delete the tag (`git tag -d v…`, `git push --delete origin v…`), fix the version, tag again |
| The changelog does not date the version       | It stops: "is followed by `unreleased`"; nothing is published        | Put the date in `CHANGELOG.md` under `## <version>`, on `main`, then move the tag           |
| The tag is not on `main`                      | It stops: "is not on main"; nothing is published                     | Merge to `main`, tag there                                                                  |
| A check fails on the tag                      | Nothing is published; the version number is still free               | Fix it on `main`, then move the tag: `git tag -f v… <commit>`, `git push -f origin v…`      |
| npm refuses the login                         | It fails at "Publish to npm"; the checks passed                      | Check the trusted publisher on npmjs.com ("Setup, once"), then Re-run the job in Actions    |
| Published, but the GitHub Release step failed | The version is on npm                                                | Re-run the job: the publish step sees the version and skips, the release is made            |
| A published version has a bug                 | npm never takes the same version again, even after an unpublish      | Release the next one (`-alpha.2`, `2.0.1`)                                                  |
| Published by mistake                          | Unpublishing is possible for 72 hours, and the number is still spent | Prefer `npm deprecate @clyso/ui-kit@<version> "Use <version>"`: installing it then warns    |

## Setup, once

**Actions.** Allowed for the repository. If the organization allows only
selected actions, allow the ones created by GitHub (`actions/*`): the
workflows use no other.

**Merging.** Settings → General → Pull Requests: "Allow rebase merging",
and "Allow merge commits" for a pull request of more than 100 commits:
"Rebase and merge" takes 100 at most (a GitHub limit). Settings → Rules →
Rulesets: a ruleset protects `main`: pull requests only, from the
maintainers ([MAINTAINERS.md](MAINTAINERS.md)), with the `check` and `e2e`
jobs passing (they can be picked once they have run once).

**Security.** Settings → Security → "Private vulnerability reporting" on:
[SECURITY.md](SECURITY.md) sends reports there.

**Pages.** Settings → Pages → Source: GitHub Actions. On a private
repository Pages needs a paid GitHub plan, and the site is public.

**npm.** The workflow logs in to npm with trusted publishing: no token and
no secret. On npmjs.com: `@clyso/ui-kit` → Settings → Trusted publisher →
GitHub Actions, with organization `clyso`, repository `ui-kit`, workflow
`release.yml`, and "Allow npm publish" on (the workflow publishes directly).
npm then lets that workflow publish through GitHub's own login.
