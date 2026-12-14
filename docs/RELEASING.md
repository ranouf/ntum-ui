# Releasing NtumUI

## Documentation site

The `pages.yml` workflow builds the library and the Angular catalog with `/ntum-ui/` as its base path, then deploys `dist/docs/browser` after a push to `main`. Enable GitHub Pages with **GitHub Actions** as the source once for this repository. Verify the live site at <https://ranouf.github.io/ntum-ui/> and check a component hash link such as `#button-title`.

## npm package

The public package is `ntum-ui`. After each merge to `main`, `release.yml` computes the next version, builds the Angular Package Format archive, runs tests, creates the tag, publishes through npm Trusted Publishing with provenance, tests the public package in a fresh Angular consumer, and creates a GitHub release with generated notes. No npm token is stored in the repository.

The initial `1.0.0` was published manually by `ranouf` and has no npm provenance attestation. The package now trusts GitHub Actions from user `ranouf`, repository `ntum-ui`, and workflow filename `release.yml`. Later versions use OIDC and include provenance.

The version formula matches HealthPulse: the major version comes from `packages/angular/package.json`; the minor version is one greater than the highest existing tag for that major; the patch version is the number of commits reachable from the release commit. The first `main` merge after `v1.0.0` produces `v1.1.<commit count>`. The workflow sets this version in the package and lockfile during its run, so a release tag points at the reviewed source commit without a separate version-bump commit. Update the source major version when beginning a new major series.

1. Merge reviewed changes into `main`. The PR workflow validates the build, package, tests, and browser behavior; the release workflow then runs automatically.
2. Confirm the release workflow succeeds, `npm view ntum-ui@X.Y.Z` returns the published version, and the public consumer test passed. npm may scan a new version for several minutes before it becomes installable; the workflow waits up to 30 minutes after publication.
3. If a release fails after its tag was pushed, run `Publish npm release` manually with the existing `vX.Y.Z` tag to retry that commit and version. The workflow skips a version already visible on npm and does not recreate an existing GitHub release.

Never add credentials to the repository or workflow files. npm versions cannot be republished.
