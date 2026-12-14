# Contributing to NtumUI

Thank you for helping make NtumUI useful to Angular developers. Please open an issue before starting a large API or architecture change so the intended public contract can be discussed.

## Setup

Use Node 24 and npm 11. Clone the repository, run `npm ci`, then `npm run build`. The library is in `packages/angular`, the CLI in `packages/cli`, source templates and the versioned manifest in `packages/registry`, and the live catalog in `apps/docs`.

Run these checks before opening a pull request:

```sh
npm run format:check
npm run lint
npm run build
npm run check:package
npm test
npm run test:consumer
npm run test:e2e
```

Run `test:consumer` and `test:e2e` one after the other: both rebuild `dist/ntum-ui`. Browser checks require Playwright Chromium; install it with `npx playwright install chromium` if needed. `test:consumer` installs the packed archive in an independent Angular application, so changes to package metadata, CLI, or templates need that check.

## Component changes

Add or change the public export, component source, unit test, registry entry, CLI source template, and working gallery example together. Run `npm run docs:catalog` after changing component inputs, outputs, selectors, or the registry. The generated catalog must remain in sync; lint checks it. Keep public inputs and outputs typed, preserve the semantic CSS token contract, use native controls and keyboard behavior where possible, and avoid Angular Signals. Use RxJS for reactive state.

Document behavioral changes and migration steps. A local override must keep the official public class, selector, inputs, outputs, and stable types. `ntum-ui doctor` and `sync` reject incompatible local contracts, and a consumer production build remains the final compatibility check.

## Pull requests

Keep each PR focused. Describe the user-facing change, public API impact, accessibility and theme behavior, and the checks you ran. Attach relevant desktop and mobile screenshots for visual changes. Do not copy source code or assets from private reference repositories without verified redistribution rights. By contributing, you agree your contribution is licensed under the repository's [MIT license](LICENSE).

For a security issue, use the private reporting path in [SECURITY.md](SECURITY.md), not a public issue.
