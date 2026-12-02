# Contributing to @clyso/ui-kit

## Reporting bugs and proposing features

Open a GitHub issue with the bug report or the feature request template. A
bug report says what you expected, what happened instead, how to reproduce
it, and which versions of the kit, Vue and the browser it happens on.

## Pull requests

1. **An issue first**, to agree on the change; a small fix can go without one.
2. **Fork and branch** from `main`.
3. **Sign off every commit.** The kit uses the
   [Developer Certificate of Origin](https://developercertificate.org/): a
   `Signed-off-by: Your Name <your.email@example.com>` line in each commit.

   ```bash
   git commit -s -m "fix(CSelect): …"
   ```

   Messages follow [Conventional Commits](https://www.conventionalcommits.org/).

4. **Run the checks** CI runs:

   ```bash
   yarn lint && yarn tokens:check && yarn test && yarn build && yarn test:ssr
   yarn build:playground && yarn test:e2e
   ```

5. **Open the pull request** against `main`. It is merged with "Rebase and
   merge", so each commit lands as it is: keep every commit small and whole.

How a component is built here, the rules and the pitfalls:
[DEVELOPMENT.md](DEVELOPMENT.md).

## License

By contributing, you agree that your work is licensed under the
[Apache 2.0 License](LICENSE). The sign-off certifies that you have the right
to submit it.
