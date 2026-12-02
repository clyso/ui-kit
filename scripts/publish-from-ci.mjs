// `prepublishOnly`: the package is published by the Release workflow, from a
// version tag on `main` (RELEASING.md), never from a laptop. A publish
// started anywhere else stops here, before anything reaches npm.
if (!process.env.GITHUB_ACTIONS) {
  process.stderr.write(
    'Published from CI only: push a version tag on main (see RELEASING.md).\n',
  );
  process.exit(1);
}
