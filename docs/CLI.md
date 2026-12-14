# Local facade and CLI

Run `ng add ntum-ui` in an Angular application to install the package and initialize the facade. Alternatively, install the package with npm and run `npx ntum-ui init`. In a workspace with multiple applications, add `--project <application>` to every project-specific command.

`init` creates `src/app/ntum-ui/` (or an equivalent location under the selected application's `sourceRoot`), an empty `components/` directory, `index.ts`, `ntum-ui.json`, and editable `theme/colors.css` and `theme/tokens.css`. It adds the `@ntum-ui` TypeScript path to the application's build tsconfig and imports the package theme from its global CSS. It installs and configures Tailwind 4 when needed, omitting Preflight so existing element styles are preserved. Running it again preserves existing files and local edits.

Application code imports from the facade:

```ts
import { NtumButtonComponent } from '@ntum-ui';
```

The initial facade re-exports `ntum-ui`. `npx ntum-ui add button` copies the installed package's button sources and switches the facade to that local component. Edit `components/button/button.component.ts` to customize it. `npx ntum-ui remove button` restores the package component through the same import and saves every local source file under `backups/` before removing it. These commands leave application imports unchanged.

When a component has stable public types, the generated facade retains them as type-only exports from the installed package. For example, `NtumSelectOption` stays importable from `@ntum-ui` after `npx ntum-ui add select`.

Other commands:

| Command       | Effect                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------ |
| `list`        | Lists available packaged components.                                                             |
| `status`      | Lists active local overrides.                                                                    |
| `diff button` | Shows line changes between the packaged template and local source.                               |
| `sync`        | Checks local component contracts, then regenerates the facade for the installed package version. |
| `doctor`      | Checks the alias, facade, package version, and local component contracts.                        |
| `update`      | Installs `ntum-ui@latest`, then synchronizes the facade without editing local components.        |

The CLI refuses to overwrite an existing local component file. `add` requires the facade version to match the installed package; use `sync` after updating `ntum-ui`. `doctor`, `sync`, and `update` reject a local component whose exported class, selector, or decorated input/output name, type, or required setting no longer matches the installed source. They use the Angular application's TypeScript installation to parse the source. `sync` also stops if an override is absent from the new package registry. These checks cover the declared component contract; the application's production build and interaction tests remain necessary for behavioral changes.

The facade replaces public exports used by application source. It does not replace a component already compiled inside the npm package or alter that component's internal dependencies.

The CLI commands expect the package and an Angular build configuration to be installed already. The `ng add` schematic installs the package first. To test an archive, pass its `.tgz` path to `npx ntum-ui update <archive>`.
