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

## Calendar

`NtumCalendarComponent` (`ntum-calendar`, CLI name `calendar`) displays a month grid with native day buttons. The required `label` names the calendar; `value` is an ISO `YYYY-MM-DD` date and `valueChange` emits a selected date. `min` and `max` optionally disable dates outside a range. `locale` controls month, weekday and full date labels (default `en-CA`). The month buttons change the visible month. Arrow keys move focus by one day or week, including across month boundaries. The selected day exposes `aria-pressed`, and today exposes `aria-current="date"`.

```html
<ntum-calendar label="Schedule date" [(value)]="date" min="2026-01-01" />
```

## Date range

`NtumDateRangeComponent` (`ntum-date-range`, CLI name `date-range`) combines two native date fields with Today and Last 7 days presets. `label` is required; `value: NtumDateRangeValue` has `start` and `end` ISO strings. `valueChange` emits the current pair. If the end precedes the start, both fields expose `aria-invalid` and a visible alert explains the error. Unlike `NtumDateRangePickerComponent`, this advanced component includes presets and is controlled directly rather than implementing `ControlValueAccessor`.

```html
<ntum-date-range label="Report period" [(value)]="range" />
```

## Chart

`NtumChartComponent` (`ntum-chart`, CLI name `chart`) renders an accessible horizontal bar chart. `label` is required; `points: readonly NtumChartPoint[]` contains `{ label, value }` entries. Each value remains visible as text beside its bar; the bar is decorative. Values below zero or nonfinite values display as zero. `locale` controls number formatting (default `en-CA`). An empty chart displays `No data`.

```html
<ntum-chart label="Tasks by project" [points]="points" />
```

The public `NtumLanguageOption`, `NtumSidebarItem`, `NtumDateRangeValue` and `NtumChartPoint` types remain importable through `@ntum-ui` after local overrides. Run `npx ntum-ui add <name>` to copy a component's matching source version, and `npx ntum-ui remove <name>` to restore the package implementation.
