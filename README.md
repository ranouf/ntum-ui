# NtumUI

**Use it. Customize it. Own it.**

NtumUI is an in-progress Angular component library. The public package will offer official components immediately and a CLI will later let an application copy and customize individual components while preserving its `@ntum-ui` imports.

The project currently has a working Angular Package Format library, a button primitive, and minimal documentation and playground applications. It is not yet ready for public consumption or publication.

## Workspace

- `packages/angular`: the `ntum-ui` Angular package.
- `apps/docs`: the documentation application.
- `apps/playground`: an application for integration exercises.
- `docs/IMPLEMENTATION.md`: technical decisions, reference inventory, and milestone tracker.
- `docs/THEMING.md`: semantic theme tokens and Tailwind 4 integration.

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

The local library build uses `ng-packagr` with Angular partial compilation. The production archive will need consumer tests before any npm release.

## License

The code authored in this repository is available under [MIT](LICENSE). Private reference repositories are used for planning only; their code and assets are not redistributed here.
