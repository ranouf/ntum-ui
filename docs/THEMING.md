# Theming and Tailwind 4

NtumUI components read semantic CSS custom properties at runtime. Import the package defaults once in an application's global stylesheet, then import an application-owned `colors.css` after them:

```css
@import 'ntum-ui/theme/tokens.css';
@import './colors.css';
```

For example, a local file can replace the brand color without rebuilding `ntum-ui`:

```css
:root,
[data-theme='dark'] {
  --ntum-primary: #7c3aed;
  --ntum-primary-foreground: #ffffff;
}
```

Set `data-theme="dark"` on the document root to use the dark token set. A local override can target `:root`, `[data-theme='dark']`, or both. The package supplies colors, typography, spacing, radii, shadows, control heights, focus, transition and overlay stacking tokens. See `theme/tokens.css` in the installed package for the full contract.

## Built-in color palettes

Set `data-palette` on the document root to use one of six palettes. Each has light and dark colors. Omit the attribute for the classic blue palette.

| Style     | Palettes             |
| --------- | -------------------- |
| Corporate | `navy`, `forest`     |
| Artistic  | `plum`, `terracotta` |
| Playful   | `candy`, `citrus`    |

```html
<html data-palette="plum" data-theme="dark"></html>
```

Changing either attribute updates components and Tailwind semantic utilities without rebuilding the application. Because the palette selectors have the same specificity as `:root`, application-owned CSS imported later can still override individual tokens.

## Tailwind 4

Applications that use Tailwind 4 can opt into semantic utilities and packaged-source scanning:

```css
@layer theme, base, components, utilities;
@import 'tailwindcss/theme.css' layer(theme);
@import 'tailwindcss/utilities.css' layer(utilities);
@import 'ntum-ui/theme/tokens.css';
@import 'ntum-ui/theme/tailwind.css';
@import './colors.css';
```

Configure `@tailwindcss/postcss` in `.postcssrc.json`. If the application already imports Tailwind, keep its existing imports and add only the two NtumUI imports and its local overrides. The example above omits Tailwind Preflight, so adding NtumUI does not reset existing element styles.

`ntum-ui/theme/tailwind.css` maps semantic tokens to utilities such as `bg-ntum-primary` and registers packaged `fesm2022` files with `@source`. Tailwind 4 otherwise ignores `node_modules`. Official components also carry their essential component CSS, so they remain usable when the application has no Tailwind setup.

The independent consumer check (`npm run test:consumer`) packs the library, installs the archive in a separate Angular application, builds it in production, and verifies that a local purple override changes the npm button. It also checks that Tailwind generated `select-none`, a class present only in the packaged component source.
