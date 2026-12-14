# NtumUI Angular package

NtumUI is an in-progress Angular component library with twelve visual components, four typed reactive form controls and two form helpers. The package exports the official components and the stable button variant and size enums. See the [visual component API](https://github.com/ranouf/ntum-ui/blob/main/docs/COMPONENTS.md) and [form control API](https://github.com/ranouf/ntum-ui/blob/main/docs/FORM_CONTROLS.md) for selectors and inputs.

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
