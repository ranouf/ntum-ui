# NtumUI Angular package

NtumUI provides 65 accessible Angular components, semantic light/dark tokens, Tailwind 4 integration, and a CLI for reversible local source overrides. The package exports official components and stable public types. Browse the [interactive catalog](https://ranouf.github.io/ntum-ui/) for working examples, selectors, inputs, outputs, and CLI commands.

Import theme tokens once in the application's global stylesheet:

```css
@import 'ntum-ui/theme/tokens.css';
```

Place application-owned token overrides after this import. If the application uses Tailwind 4, import `ntum-ui/theme/tailwind.css` after Tailwind's theme and utilities to expose semantic utilities and scan classes in the packaged components. See [the theming guide](https://github.com/ranouf/ntum-ui/blob/main/docs/THEMING.md).

Install and initialize the application-local facade with `ng add ntum-ui`, then import components from `@ntum-ui`:

```ts
import { NtumBadgeComponent, NtumButtonComponent } from '@ntum-ui';
```

Run `npx ntum-ui list` for the versioned source registry. `npx ntum-ui add badge` copies a component into the application while keeping the import above; `npx ntum-ui remove badge` restores the npm implementation and backs up local edits. See the [CLI guide](https://github.com/ranouf/ntum-ui/blob/main/docs/CLI.md).

NtumUI requires Angular 22 and RxJS 7. The CLI uses the Angular application's TypeScript installation to check local component contracts during `doctor`, `sync`, and `update`. The package is licensed under [MIT](https://github.com/ranouf/ntum-ui/blob/main/LICENSE).

See the [migration guide](https://github.com/ranouf/ntum-ui/blob/main/docs/MIGRATING.md) for package updates, [changelog](https://github.com/ranouf/ntum-ui/blob/main/CHANGELOG.md) for changes, and [security policy](https://github.com/ranouf/ntum-ui/blob/main/SECURITY.md) for private reports.
