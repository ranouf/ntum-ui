# NtumUI

**Use it. Customize it. Own it.**

NtumUI is an in-progress Angular component library. The package contains a button and a CLI that initializes an application-local `@ntum-ui` facade. The CLI can copy, customize, and restore the button while keeping application imports unchanged.

The project has a working Angular Package Format library, a button primitive, and minimal documentation and playground applications. The full component catalog and public npm release are still in progress.

## Workspace

- `packages/angular`: the `ntum-ui` Angular package.
- `apps/docs`: the documentation application.
- `apps/playground`: an application for integration exercises.
- `docs/IMPLEMENTATION.md`: technical decisions, reference inventory, and milestone tracker.
- `docs/THEMING.md`: semantic theme tokens and Tailwind 4 integration.
- `docs/CLI.md`: local facade and override commands.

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

The local library build uses `ng-packagr` with Angular partial compilation. `npm run test:consumer` installs the generated archive into an independent Angular app and checks local override and restoration.

## License

The code authored in this repository is available under [MIT](LICENSE). Private reference repositories are used for planning only; their code and assets are not redistributed here.
