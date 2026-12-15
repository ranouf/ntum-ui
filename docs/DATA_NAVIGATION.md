# Data and navigation

## Table

`NtumTableComponent` (`ntum-table`, CLI name `table`) renders a native table with a required `caption`. For a simple read-only table, pass `columns: readonly NtumTableColumn[]` and `rows: readonly NtumTableRow[]`. For interactive tables, use `data` and `fields` with projected header, cell, action and row-detail templates. The component supports sorting, row selection, column and row movement, resizing, empty and loading states, plus `flow`, `header-fix`, `timesheet` and `skeleton` variants. The table scrolls horizontally when necessary.

```ts
import type { NtumTableColumn, NtumTableRow } from '@ntum-ui';

readonly columns: readonly NtumTableColumn[] = [
  { key: 'name', header: 'Project' },
  { key: 'tasks', header: 'Tasks', align: 'right' },
];
readonly rows: readonly NtumTableRow[] = [{ name: 'Atlas', tasks: 3 }];
```

```html
<ntum-table caption="Projects" [columns]="columns" [rows]="rows" />
```

The types remain importable through `@ntum-ui` after a local override. Use `npx ntum-ui add table` to customize its source and `npx ntum-ui remove table` to restore the package version.

## Filter bar

`NtumFilterBarComponent` (`ntum-filter-bar`, CLI name `filter-bar`) is a named search landmark for projected form controls. Its native `Clear filters` button emits `cleared`; the application resets its own filter values in response. Set `label` to identify the landmark, and `showClear="false"` when no clear action is available.

```html
<ntum-filter-bar label="Project filters" (cleared)="clearFilters()">
  <ntum-search-input label="Filter projects" [formControl]="queryControl" />
</ntum-filter-bar>
```

Use `npx ntum-ui add filter-bar` to customize the source and `npx ntum-ui remove filter-bar` to restore the package version.

## Active filters

`NtumActiveFiltersComponent` (`ntum-active-filters`, CLI name `active-filters`) displays a named region containing current filters. Each `NtumActiveFilter` has a stable `key`, `label` and displayed `value`. Individual removal buttons emit the key through `removed`; `Clear all filters` emits `cleared`. The application updates the `filters` array after either event. An empty array displays `No active filters`.

```ts
import type { NtumActiveFilter } from '@ntum-ui';

readonly filters: readonly NtumActiveFilter[] = [
  { key: 'region', label: 'Region', value: 'North' },
];
```

```html
<ntum-active-filters
  [filters]="filters"
  (removed)="removeFilter($event)"
  (cleared)="clearFilters()"
/>
```

The type remains available through `@ntum-ui` after a local override. Use `npx ntum-ui add active-filters` to customize the source and `npx ntum-ui remove active-filters` to restore the package version.

## Tabs

`NtumTabsComponent` (`ntum-tabs`, CLI name `tabs`) renders a named tab list and linked panels. Each `NtumTab` has a unique `id`, visible `label`, and either `content` text or an Angular `TemplateRef` for rich content. Optional `disabled` tabs are skipped by keyboard navigation. Left and right arrows wrap between enabled tabs; Home and End select the first or last enabled tab. The component emits `activeIdChange` and supports two-way binding with `[(activeId)]`.

```ts
import type { NtumTab } from '@ntum-ui';

readonly tabs: readonly NtumTab[] = [
  { id: 'overview', label: 'Overview', content: 'Project overview' },
  { id: 'activity', label: 'Activity', content: 'Recent activity' },
];
activeId = 'overview';
```

```html
<ntum-tabs label="Project sections" [tabs]="tabs" [(activeId)]="activeId" />
```

For rich content, declare `<ng-template #details>...</ng-template>` and pass `template: details` in the tab list. The `NtumTab` type remains available through `@ntum-ui` after a local override. Use `npx ntum-ui add tabs` to customize the source and `npx ntum-ui remove tabs` to restore the package version.

## Accordion

`NtumAccordionComponent` (`ntum-accordion`, CLI name `accordion`) uses native `<details>` and `<summary>` elements. Each `NtumAccordionItem` has a unique `id`, visible `title`, and either `content` text or an Angular `TemplateRef`; `disabled` items cannot be opened. The component opens one item at a time by default. Set `multiple` to allow several open items, and update `expandedIds` from `expandedIdsChange` (or use two-way binding). Native summary elements remain keyboard operable.

```html
<ntum-accordion label="Project details" [items]="items" [(expandedIds)]="expandedIds" />
```

The `NtumAccordionItem` type remains available through `@ntum-ui` after a local override. Use `npx ntum-ui add accordion` to customize the source and `npx ntum-ui remove accordion` to restore the package version.

## Breadcrumb

`NtumBreadcrumbComponent` (`ntum-breadcrumb`, CLI name `breadcrumb`) renders a named navigation landmark and ordered list. Each `NtumBreadcrumbItem` has a visible `label` and optional `href`. Ancestor items with an `href` are native links; the final item is always rendered as the current page with `aria-current="page"`. Set `label` when more than one breadcrumb appears on a page.

```html
<ntum-breadcrumb [items]="breadcrumbItems" />
```

The `NtumBreadcrumbItem` type remains available through `@ntum-ui` after a local override. Use `npx ntum-ui add breadcrumb` to customize the source and `npx ntum-ui remove breadcrumb` to restore the package version.

## Stepper

`NtumStepperComponent` (`ntum-stepper`, CLI name `stepper`) displays an ordered list of `NtumStep` items, each with a unique `id` and visible `label`. Set `currentId` to the current step. It is marked with `aria-current="step"`; completed steps offer native buttons that emit `currentIdChange` when selected. Upcoming steps are noninteractive. Set `allowPrevious` to `false` to disable backward navigation. The component supports two-way binding with `[(currentId)]`.

```html
<ntum-stepper label="Checkout progress" [steps]="steps" [(currentId)]="currentId" />
```

The `NtumStep` type remains available through `@ntum-ui` after a local override. Use `npx ntum-ui add stepper` to customize the source and `npx ntum-ui remove stepper` to restore the package version.

## Menu

`NtumMenuComponent` (`ntum-menu`, CLI name `menu`) opens a named action menu from a native button. Supply `label` and `items: readonly NtumMenuItem[]`, with unique `id` values. A selected action emits its ID through `selected`. Disabled actions cannot be chosen. Arrow keys, Home and End move focus among enabled items; Escape closes the menu and returns focus to the trigger. Selection and outside pointer interaction also close it.

```html
<ntum-menu label="Project actions" [items]="actions" (selected)="handleAction($event)" />
```

The `NtumMenuItem` type remains available through `@ntum-ui` after a local override. Use `npx ntum-ui add menu` to customize the source and `npx ntum-ui remove menu` to restore the package version.

## Dropdown

`NtumDropdownComponent` (`ntum-dropdown`, CLI name `dropdown`) opens a single-choice listbox from a named button. Supply `label` and `options: readonly NtumDropdownOption[]`, with unique `value` strings. Set `value` and update it from `valueChange`, or use `[(value)]`. The trigger displays the selected option label, or `placeholder` when nothing is selected. Arrow keys, Home and End move focus among enabled options; Escape closes the listbox and returns focus to the trigger. Selection and outside pointer interaction also close it. For a form field with validation, use `NtumSelectComponent`.

```html
<ntum-dropdown label="Choose region" [options]="regions" [(value)]="region" />
```

The `NtumDropdownOption` type remains available through `@ntum-ui` after a local override. Use `npx ntum-ui add dropdown` to customize the source and `npx ntum-ui remove dropdown` to restore the package version.

## Pagination

`NtumPaginationComponent` (`ntum-pagination`, CLI name `pagination`) provides native Previous and Next buttons inside a named navigation region. Pages are one-based. Set `totalItems`, `pageSize`, and the current `page`; update `page` when `pageChange` emits. The component clamps the displayed page to the available range. An empty collection displays page 1 of 1 with both buttons disabled. Use `disabled` to prevent navigation.

```html
<ntum-pagination
  label="Project pages"
  [totalItems]="projectCount"
  [pageSize]="10"
  [page]="page"
  (pageChange)="page = $event"
/>
```

Use `npx ntum-ui add pagination` to customize its source locally and `npx ntum-ui remove pagination` to restore the package version.

## Empty state

`NtumEmptyStateComponent` (`ntum-empty-state`, CLI name `empty-state`) renders a region named by its required `title`, an optional `description`, and projected content for a next action. Projected buttons and links keep their native keyboard behavior.

```html
<ntum-empty-state title="No projects" description="Create one to get started">
  <ntum-button>Create project</ntum-button>
</ntum-empty-state>
```

Use `npx ntum-ui add empty-state` to customize its source locally and `npx ntum-ui remove empty-state` to restore the package version.

## Skeleton

`NtumSkeletonComponent` (`ntum-skeleton`, CLI name `skeleton`) announces a loading status through its `label` (default `Loading`). The placeholder shape is hidden from assistive technology. Set `width`, `height`, and `shape` (`rectangle` or `circle`) to match the content being loaded. Its pulse animation stops when the user prefers reduced motion.

```html
<ntum-skeleton label="Loading project" width="12rem" height="1.5rem" />
```

Use `npx ntum-ui add skeleton` to customize its source locally and `npx ntum-ui remove skeleton` to restore the package version.
