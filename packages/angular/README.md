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

The `@ntum-ui` application-local facade and customization CLI are planned but not implemented in this package version. See the [project roadmap](https://github.com/ranouf/ntum-ui) for current status.
