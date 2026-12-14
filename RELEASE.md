# Release process

Branches: `development` (all files, daily work) → `testing` (shipping files only, generated) → tag `x.y.z` → `main` (released source).

## One-time setup
1. Create `development` from `main` (1.3.0 was tagged and released from `main`; there is no `development` yet):
   `git checkout main && git pull && git checkout -b development && git push -u origin development`, then make it the default branch on GitHub (Settings → General → Default branch), so the weekly testing run fires.
2. GitHub → Settings → Actions → General → Workflow permissions → **Read and write**
3. WordPress.org deploy (optional): Settings → Secrets and variables → Actions → secrets `SVN_USERNAME`, `SVN_PASSWORD` (a wordpress.org committer on `b-carousel-block`), and the repository **variable** `WPORG_DEPLOY` = `true`. Without that variable a tag publishes the GitHub Release only and nothing goes to WordPress.org.
4. Optional but recommended: `brew install gh && gh auth login` (lets `npm run release` verify the testing run is green)

## Every release
1. On `development`: bump `Version:` and the `BICB_VERSION` define in `index.php`, `version` in `src/block.json` (built into `build/block.json`), and `Stable tag:` + changelog in `readme.txt`. Commit.
2. **Build from a released bpl-tools version.** `npm run ship` refuses unless `../bpl-tools` is clean and checked out at a `vX.Y.Z` tag on GitHub, because the release must be rebuildable from the public source. If this release needs bpl-tools changes, commit them there, list them under Unreleased in its `CHANGELOG.md` and run `npm run release:patch` (or `:minor` / `:major`) in bpl-tools first. Otherwise check out its latest release.
3. `npm run ship` → bundle, record the bpl-tools version in `.bpl-tools-ref` and in `readme.txt` → Source Code, commit the rebuilt `build/` + `languages/`, push development, copy shipping files to `testing`, push.
   (`npm run push:testing` alone if you already shipped and committed. It checks that `.bpl-tools-ref` still matches the bpl-tools checkout, and tells you to re-run `npm run ship` if not. The first `push:testing` needs `.bpl-tools-ref`, so run `npm run ship` once.)
4. Watch Actions → **Testing branch**: PHP lint on every version from Requires PHP (7.4) to 8.5, coding standards (`phpcs.xml.dist`, report only) and the all-files escaping sniff (report only), Plugin Check (strict, blocking), WordPress.org guidelines (`.github/compliance/guidelines.py`), WP-CLI smoke and PHPUnit (`tests/php`) on PHP 7.4 + 8.3 (wp-env), and free + Pro side by side (`tests/ci`, a stub stands in for Pro). Mondays 03:00 UTC the last `testing` tree is re-run against current WordPress.
5. Green → `npm run release` → confirms the recorded bpl-tools version is tagged on GitHub, tags `testing` as the version, fast-forwards `main`.
   Actions → **Release** re-runs the checks on the tag and publishes the GitHub Release with the zip (and commits to WordPress.org SVN when `WPORG_DEPLOY` is `true`).

Every other push and pull request runs **CI** (`ci.yml`): the same checks on what the zip ships, plus ESLint and a fresh build from `src/` with `npm ci` (from `package-lock.json`) on Node 22 and 24, and for pull requests an installable zip.

## Tests, locally
- Coding standards: `~/.composer/vendor/bin/phpcs` in the plugin folder; the ruleset is `phpcs.xml.dist`.
- PHPUnit: `composer install -d tests/php`, then with the WordPress test suite checked out: `WP_TESTS_DIR=/path/to/wordpress-develop/tests/phpunit tests/php/vendor/bin/phpunit -c tests/php/phpunit.xml.dist`.
- Guidelines: `python3 .github/compliance/guidelines.py <check> --free --offline` (checks: trialware, hosts, links, readme, code, package, i18n, freemius).

Shipping list lives in two places — keep them in sync: `package.json` → `zip`, and `SHIP=(...)` in `bin/push-testing.sh` + `bin/release.sh`.
