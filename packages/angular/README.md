# NtumUI Angular package

NtumUI is an in-progress Angular component library. This package currently exports `NtumButtonComponent`, `NtumButtonVariant`, and `NtumButtonSize`.

Import theme tokens once in the application's global stylesheet:

```css
@import 'ntum-ui/theme/tokens.css';
```

Place application-owned token overrides after this import. If the application uses Tailwind 4, import `ntum-ui/theme/tailwind.css` after Tailwind's theme and utilities to expose semantic utilities and scan classes in the packaged components. See [the theming guide](https://github.com/ranouf/ntum-ui/blob/main/docs/THEMING.md).

```ts
import { NtumButtonComponent } from 'ntum-ui';
```

The CLI currently supports `ntum-ui list` from a versioned source registry. The application-local `@ntum-ui` facade and customization commands are still in development. See the [project roadmap](https://github.com/ranouf/ntum-ui) for current status.
