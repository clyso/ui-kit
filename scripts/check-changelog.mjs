// The release refuses a version that CHANGELOG.md does not date: its
// heading, `## <version>`, must be followed by the release date in
// backticks (`2026-12-02`), not `unreleased`. Run by release.yml with the
// tag's version; `node scripts/check-changelog.mjs 2.0.0-alpha.2`.
import { readFileSync } from 'node:fs';

const version =
  process.argv[2] ?? JSON.parse(readFileSync('package.json', 'utf8')).version;
const lines = readFileSync('CHANGELOG.md', 'utf8').split('\n');
const heading = lines.findIndex((line) => line.trim() === `## ${version}`);

if (heading === -1) {
  process.stderr.write(`CHANGELOG.md has no section "## ${version}".\n`);
  process.exit(1);
}

const date = lines.slice(heading + 1).find((line) => line.trim() !== '');

if (!/^`\d{4}-\d{2}-\d{2}`$/.test(date?.trim() ?? '')) {
  process.stderr.write(
    `CHANGELOG.md: "## ${version}" is followed by ${date?.trim() ?? 'nothing'}, not its release date in backticks (\`YYYY-MM-DD\`).\n`,
  );
  process.exit(1);
}

process.stdout.write(`CHANGELOG.md dates ${version}: ${date.trim()}\n`);
