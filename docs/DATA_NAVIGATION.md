# Data and navigation

## Table

`NtumTableComponent` (`ntum-table`, CLI name `table`) renders a native read-only table with a required `caption`. Pass `columns: readonly NtumTableColumn[]` and `rows: readonly NtumTableRow[]`. Each column has a `key`, visible `header`, and optional right alignment. The first column becomes a row header. An empty table shows `emptyMessage` (default `No results`) across all columns. The table scrolls horizontally when necessary.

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
