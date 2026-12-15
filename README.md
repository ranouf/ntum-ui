# NtumUI

**Use it. Customize it. Own it.**

NtumUI is an Angular component library. The package contains 63 components and a CLI that initializes an application-local `@ntum-ui` facade. The CLI can copy, customize, and restore individual components while keeping application imports unchanged.

The project has an Angular Package Format library, an [interactive 63-component catalog](https://ranouf.github.io/ntum-ui/), and a playground application. The [npm package](https://www.npmjs.com/package/ntum-ui) is published automatically after validated merges to `main` through the [release workflow](.github/workflows/release.yml).

## Workspace

- `packages/angular`: the `ntum-ui` Angular package.
- `apps/docs`: the documentation application.
- `packages/testing`: reusable standalone-component test helper for workspace tests.
- `scripts/generate-docs-catalog.mjs`: generates the searchable catalog and API tables from the public component sources; `npm run docs:catalog:check` catches missing gallery panels or stale metadata.
- `apps/playground`: an application for integration exercises.
- `docs/IMPLEMENTATION.md`: technical decisions, reference inventory, and milestone tracker.
- `docs/THEMING.md`: semantic theme tokens and Tailwind 4 integration.
- `docs/CLI.md`: local facade and override commands.
- `docs/COMPONENTS.md`: visual component API and CLI names.
- `docs/FORM_CONTROLS.md`: reactive form control API and example.
- `docs/DATA_NAVIGATION.md`: data and navigation component APIs and examples.
- `docs/OVERLAYS_FEEDBACK.md`: overlay and feedback component APIs and examples.
- `docs/ADVANCED_COMPONENTS.md`: advanced component APIs and examples.
- `docs/RELEASING.md`: npm and GitHub Pages release procedure.
- `docs/AUTOMATION.md`: dependency updates, required checks, auto-merge, deployment, and failure alerts.
- `docs/MIGRATING.md`: package update and local override migration guide.
- `docs/ACCEPTANCE.md`: verified 1.0 acceptance criteria.

See [CONTRIBUTING.md](CONTRIBUTING.md) for development and pull requests, [SECURITY.md](SECURITY.md) for private vulnerability reports, and [CHANGELOG.md](CHANGELOG.md) for release changes.

## Local development

Node 24.15+ and npm 11.5+ are recommended for the current Angular 22 toolchain.

```sh
npm ci
npm run build:lib
npm run build:docs
npm run build:playground
npm run lint
npm test
npm run test:consumer
```

The documentation app provides category navigation, live examples, generated input and output tables, code and CLI command copying, and light/dark theme previews. For a local GitHub Pages build, run `npm run build:docs -- --base-href=/ntum-ui/`.

The local library build uses `ng-packagr` with Angular partial compilation. `npm run test:consumer` installs the generated archive into an independent Angular app and checks local override and restoration.

## License

The code authored in this repository is available under [MIT](LICENSE). Private reference repositories are used for planning only; their code and assets are not redistributed here.
