# Releasing NtumUI

## Documentation site

The `pages.yml` workflow builds the library and the Angular catalog with `/ntum-ui/` as its base path, then deploys `dist/docs/browser` after a push to `main`. Enable GitHub Pages with **GitHub Actions** as the source once for this repository. Verify the live site at <https://ranouf.github.io/ntum-ui/> and check a component hash link such as `#button-title`.

## npm package

The public package is `ntum-ui`. The source version in `packages/angular/package.json`, the workspace lockfile, and the release tag must agree. The `release.yml` workflow validates the tag, builds the Angular Package Format archive, checks its files, runs unit tests, publishes unpublished versions with npm provenance, and creates a GitHub release with generated notes.

Before the first release, verify that the npm name is available and publish the initial version from an authenticated npm account that should own the package. The first publish creates its npm package settings page. Then configure a GitHub Actions trusted publisher for user `ranouf`, repository `ntum-ui`, and workflow filename `release.yml` in the package's npm settings. Push the matching tag after that; the workflow verifies the existing package and creates the GitHub release without trying to republish it. Later versions publish through OIDC with provenance and need no long-lived npm token. Use a new semantic version for every publish; npm versions cannot be republished.

For a release after trusted publishing is configured:

1. Merge the reviewed changes into `main` and wait for PR validation.
2. Update `packages/angular/package.json` and `package-lock.json` to the release version, and verify `npm run build:lib`, `npm run check:package`, `npm test`, `npm run test:consumer`, and `npm run test:e2e`.
3. Tag that commit as `vX.Y.Z` and push the tag. The release workflow publishes the matching package and generates a GitHub release.
4. Confirm the workflow succeeds, `npm view ntum-ui@X.Y.Z` returns the published version, and run `npm run test:public-consumer -- X.Y.Z` to install that registry package in a fresh Angular application, run `ng add`, build, and render it.

The initial publish requires interactive npm authentication because Trusted Publishing cannot be configured before the package exists. Never add credentials to the repository or workflow files.
