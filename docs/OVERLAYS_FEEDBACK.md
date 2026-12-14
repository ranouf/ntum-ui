# Overlays and feedback

## Alert

`NtumAlertComponent` (`ntum-alert`, CLI name `alert`) presents a persistent contextual message. Set the required `title` and project explanatory content. `variant` accepts `info` (default), `success`, `warning`, or `danger`. The danger variant uses `role="alert"`; other variants use `role="status"`. Use an alert for content that should remain in the page, and avoid repeating the same announcement in a toast.

```html
<ntum-alert title="Changes saved" variant="success">Your profile is up to date.</ntum-alert>
```

## Progress bar

`NtumProgressBarComponent` (`ntum-progress-bar`, CLI name `progress-bar`) shows determinate progress from 0 to 100. The required `label` names the task for assistive technology. `value` defaults to 0 and is bounded to the valid range for both the fill and `aria-valuenow`. Nonfinite values display 0.

```html
<ntum-progress-bar label="Upload progress" [value]="65" />
```

## Spinner

`NtumSpinnerComponent` (`ntum-spinner`, CLI name `spinner`) announces an indeterminate loading status through `label` (default `Loading`). `size` accepts `small` or `medium` (default). The ring is decorative and its animation is removed when reduced motion is requested.

```html
<ntum-spinner label="Loading results" size="small" />
```

All three components are exported from `ntum-ui` and the consumer's `@ntum-ui` facade. Run `npx ntum-ui add <name>` to customize a component locally and `npx ntum-ui remove <name>` to restore the packaged implementation. Keep a visible or nearby explanation for a progress indicator so users understand what is loading.
