# Releasing the npm packages

| Package | Folder | Tag prefix | npm |
|---|---|---|---|
| `@nikku876/hushh-sdk` | `packages/sdk` | `sdk-v` | https://www.npmjs.com/package/@nikku876/hushh-sdk |
| `@nikku876/hushh-kit` | `hushh-widgets` | `kit-v` | https://www.npmjs.com/package/@nikku876/hushh-kit |

Releases are published by `.github/workflows/packages.yml`, never from a laptop.
Pushing a tag publishes the matching package with [npm provenance](https://docs.npmjs.com/generating-provenance-statements)
and creates a GitHub release from its `CHANGELOG.md` section.

## Every release

1. On a branch, bump `version` in the package's `package.json`.
   - Fixes only → patch (`0.1.1` → `0.1.2`).
   - New features, or anything that breaks the API while we're before 1.0 → minor (`0.1.x` → `0.2.0`).
   - Previews → prerelease (`0.2.0-beta.0`). The workflow publishes `-beta.N` under the npm tag `beta`, `-rc.N` under `rc`, and plain versions under `latest`.
2. In the package's `CHANGELOG.md`, rename `Unreleased` to today's date, e.g. `## 0.1.1 - 2026-12-04`.
3. Run the same checks CI runs:
   ```bash
   npm run sdk:check   # or: npm run kit:check
   ```
   This runs typecheck, tests and build, then `publint` and `attw`, then installs the packed tarball into an empty project and uses it.
4. Open a PR. The `packages` workflow must pass. Merge it.
5. Tag the merge commit on `main` and push the tag:
   ```bash
   git checkout main && git pull
   git tag sdk-v0.1.1        # or kit-v0.1.0-beta.0
   git push origin sdk-v0.1.1
   ```
   The workflow fails if the tag doesn't match `package.json`.
6. Check the result: the GitHub release, the npm page (it should show a provenance badge), and
   `npm view @nikku876/hushh-sdk dist-tags`.

## One-time setup

### 1. A GitHub environment called `npm`

Repo → Settings → Environments → New environment → `npm`.
Optionally add yourself as a required reviewer, so every publish waits for a click.

### 2. Trusted publishing (no npm token in GitHub)

For each package on npmjs.com: package → Settings → Trusted Publisher → GitHub Actions:

- Organization or user: `Kali-Decoder`
- Repository: `midnight-hushhprotocol`
- Workflow filename: `packages.yml`
- Environment: `npm`

Then, under Publishing access, choose "Require two-factor authentication and disallow tokens".
After that, only this workflow can publish.

### 3. The kit's first publish

npm only lets you add a trusted publisher to a package that already exists, so
`@nikku876/hushh-kit` needs one publish before step 2 is possible. Use a short-lived token for it:

1. npmjs.com → Access Tokens → Generate New Token → Granular. Packages: read and write.
   Expiry: 1 day. Allow it to bypass 2FA.
2. Save it as the repo secret `NPM_TOKEN` (Settings → Secrets and variables → Actions).
3. Push `kit-v0.1.0-beta.0`. The workflow publishes it with provenance.
4. Delete the `NPM_TOKEN` secret, revoke the token, and set up trusted publishing for the kit (step 2).

The SDK already exists on npm, so set up trusted publishing for it before pushing `sdk-v0.1.1`.

Never paste npm tokens into chats, issues or commits. Revoke any token that was ever shared.

## Fixing a bad release

npm versions can't be overwritten. Publish a new patch with the fix. If people should
stop installing the bad version:

```bash
npm deprecate @nikku876/hushh-sdk@0.1.2 "Broken build, use 0.1.3"
```

To point a dist-tag at another version, e.g. after a bad beta:

```bash
npm dist-tag add @nikku876/hushh-kit@0.1.0-beta.0 beta
```

`npm unpublish` only works within 72 hours and blocks that version number forever. Prefer deprecating.
