# Advanced components

## Metric card

`NtumMetricCardComponent` (`ntum-metric-card`, CLI name `metric-card`) renders a named metric in a themed surface. `label` and `value` are required. Optional `change` is readable text; `trend` (`up`, `down`, or `neutral`) applies a semantic color without replacing the text explanation.

```html
<ntum-metric-card label="Open tasks" [value]="42" change="+12% this week" trend="up" />
```

## Theme toggle

`NtumThemeToggleComponent` (`ntum-theme-toggle`, CLI name `theme-toggle`) is a controlled light/dark switch. Bind `theme` and handle `themeChange`. The button announces the next action and exposes `aria-pressed` for the dark state. The consumer applies its chosen theme to the document, for example by setting `document.documentElement.dataset.theme` to the emitted value. The component does not mutate global document state on its own.

```html
<ntum-theme-toggle [theme]="theme" (themeChange)="setTheme($event)" />
```

## Language switcher

`NtumLanguageSwitcherComponent` (`ntum-language-switcher`, CLI name `language-switcher`) is a controlled native select. `languages: readonly NtumLanguageOption[]` contains `{ code, label }` entries. `value` is the selected code and `valueChange` emits the next code. `label` defaults to `Language`; `id` can be set when integrating with existing labels. The application loads translations and changes locale after receiving the event.

```ts
import type { NtumLanguageOption } from '@ntum-ui';
readonly languages: readonly NtumLanguageOption[] = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
];
```

```html
<ntum-language-switcher [languages]="languages" [(value)]="language" />
```

## Section

`NtumSectionComponent` (`ntum-section`, CLI name `section`) wraps projected content in a named section. Set required `title` and choose a real heading `level` of `2` (default) or `3` to fit the surrounding document outline. The section's `aria-labelledby` points to that heading.

```html
<ntum-section title="Project summary" [level]="3"><p>Latest activity.</p></ntum-section>
```

## Sidebar

`NtumSidebarComponent` (`ntum-sidebar`, CLI name `sidebar`) renders native navigation links. Set required `label`, `items: readonly NtumSidebarItem[]` with `{ id, label, href }` entries, and `currentId` to mark exactly the active item with `aria-current="page"`. The component does not intercept navigation.

```html
<ntum-sidebar label="Project navigation" [items]="sidebarItems" currentId="overview" />
```

## Toolbar

`NtumToolbarComponent` (`ntum-toolbar`, CLI name `toolbar`) groups projected native actions under a required `label`. Arrow Left and Arrow Right move focus between enabled buttons, links, inputs and selects; Home and End jump to the first and last. The actions remain ordinary controls and retain their own click and keyboard behavior.

```html
<ntum-toolbar label="Editor actions"><button>Save</button><button>Share</button></ntum-toolbar>
```

The public `NtumLanguageOption` and `NtumSidebarItem` types remain importable through `@ntum-ui` after local overrides. Run `npx ntum-ui add <name>` to copy a component's matching source version, and `npx ntum-ui remove <name>` to restore the package implementation.
