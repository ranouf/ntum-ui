# Visual components

Import components from the application-local facade after running `ng add ntum-ui`:

```ts
import { NtumButtonComponent, NtumBadgeComponent } from '@ntum-ui';
```

The same imports select official npm implementations or application-owned overrides. Run `npx ntum-ui add <name>` to copy a component into the application and `npx ntum-ui remove <name>` to restore the npm implementation. The [gallery](../apps/docs/src/app/app.html) contains working examples of every component below.

| Component    | Selector            | Inputs                                                                                                                                                                     | Output or content                                     | CLI name       |
| ------------ | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | -------------- |
| Button       | `ntum-button`       | `variant: NtumButtonVariant` (primary, secondary, outline), `size: NtumButtonSize` (small, medium, large), `icon: LucideIconInput`, `label`, `type`, `disabled`, `loading` | Projected text and native button click                | `button`       |
| Button group | `ntum-button-group` | **`label` required**, `orientation: horizontal \| vertical`                                                                                                                | Projected buttons                                     | `button-group` |
| Link         | `ntum-link`         | **`href` required**, `variant: default \| muted`, `current: page \| step \| null`                                                                                          | Projected link text and native navigation             | `link`         |
| Badge        | `ntum-badge`        | `variant: neutral \| success \| warning \| danger`                                                                                                                         | Projected short label                                 | `badge`        |
| Chip         | `ntum-chip`         | **`label` required**, `removable`, `disabled`                                                                                                                              | `removed` when its named remove button is activated   | `chip`         |
| Avatar       | `ntum-avatar`       | **`name` required**, `src`, `size: small \| medium \| large`                                                                                                               | Image or labelled initials fallback                   | `avatar`       |
| Icon         | `ntum-icon`         | `decorative` (true by default), `label`                                                                                                                                    | Projected glyph or SVG                                | `icon`         |
| Card         | `ntum-card`         | `variant: outline \| raised`                                                                                                                                               | Projected content, including its own semantic heading | `card`         |
| Separator    | `ntum-separator`    | `orientation: horizontal \| vertical`, `decorative`                                                                                                                        | `role=separator` unless decorative                    | `separator`    |
| Title        | `ntum-title`        | **`text` required**, `level: 1 \| 2 \| 3 \| 4 \| 5 \| 6`                                                                                                                   | A native heading at the chosen level                  | `title`        |
| Field value  | `ntum-field-value`  | **`label` required**, `value: string \| number \| null`, `emptyText`                                                                                                       | A definition list with label and read-only value      | `field-value`  |

The visual components use semantic CSS tokens from `ntum-ui/theme/tokens.css`. Pass a Lucide icon to `ntum-button` with `[icon]="saveIcon"`, where `saveIcon = LucideSave` from `@lucide/angular`. When the button has no visible text, set `label` to name its action. An icon name string also works when registered with Lucide's `provideLucideIcons`. `ntum-icon-button` was removed; use `ntum-button` with `icon` and `label` instead. Set `[decorative]="false"` and a nonempty `label` on an icon that conveys meaning. Use headings in card content, and choose a title level that fits the page outline. Removing a chip emits `removed`; the application controls whether the chip remains visible.
