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

## Tooltip

`NtumTooltipComponent` (`ntum-tooltip`, CLI name `tooltip`) adds a short, noninteractive hint to its projected text trigger. `text` is required. The trigger can be focused with Tab and exposes `aria-describedby`; the hint appears on hover or focus, closes on pointer exit or blur, and can be dismissed with Escape. Keep the projected content short and avoid placing another interactive control inside it.

```html
<ntum-tooltip text="Available in settings">More information</ntum-tooltip>
```

## Loading overlay

`NtumLoadingOverlayComponent` (`ntum-loading-overlay`, CLI name `loading-overlay`) wraps a content region. Set `loading` while an operation is pending and give the operation a clear `label`. During loading, the region exposes `aria-busy="true"`, projected content becomes `inert`, and a status is announced. After loading, the content becomes interactive again. The overlay does not manage asynchronous work itself.

```html
<ntum-loading-overlay [loading]="busy" label="Refreshing report">
  <button type="button">Open report</button>
</ntum-loading-overlay>
```

## Toast

`NtumToastComponent` (`ntum-toast`, CLI name `toast`) displays a controlled transient message. Set required `title`, optional `message`, and `variant` (`info`, `success`, `warning`, or `danger`). `visible` defaults to `true`; `visibleChange` and `dismissed` fire when its named dismiss button is pressed. `dismissible` can hide that button. The danger variant uses `role="alert"`; others use `role="status"`. The application decides when to remove or time out a toast, so important guidance should also remain in the page.

```html
<ntum-toast title="Saved" message="Profile updated" [(visible)]="showToast" />
```

## Popover

`NtumPopoverComponent` (`ntum-popover`, CLI name `popover`) provides a nonmodal panel from a native button. The required `label` names both button and panel; `open`/`openChange` support a controlled state. Project panel content inside the component. The button exposes `aria-expanded` and `aria-controls`; opening moves focus to the panel. Escape closes it and returns focus, while a pointer press outside closes it without stealing focus.

```html
<ntum-popover label="Project details"><p>Created today</p></ntum-popover>
```

## Dialog

`NtumDialogComponent` (`ntum-dialog`, CLI name `dialog`) uses the browser's native modal dialog. Set a required `title`, bind `open`/`openChange`, and project content into the body. `size` accepts `medium` or `large`. The title names the dialog through `aria-labelledby`. The browser makes the rest of the page inert and traps focus while open. Escape and the named close button emit `dismissed` and `openChange: false`, and focus returns to the element that was active before opening.

```html
<button type="button" (click)="dialogOpen = true">Open dialog</button>
<ntum-dialog title="Project details" [(open)]="dialogOpen">
  <p>Review the project before continuing.</p>
</ntum-dialog>
```

## Confirmation dialog

`NtumConfirmationDialogComponent` (`ntum-confirmation-dialog`, CLI name `confirmation-dialog`) presents a native modal question. Both `title` and `message` are required and name or describe the dialog. `confirmLabel` defaults to `Confirm`; `cancelLabel` defaults to `Cancel`. `danger` applies the danger token to the confirmation action. `open`/`openChange` control visibility. The first focusable action is Cancel. Confirmation emits `confirmed`, while Cancel or Escape emits `cancelled`; either closes the dialog and restores focus. The component does not perform the confirmed action itself.

```html
<ntum-confirmation-dialog
  title="Delete project?"
  message="This cannot be undone."
  confirmLabel="Delete"
  [danger]="true"
  [(open)]="showConfirmation"
  (confirmed)="deleteProject()"
/>
```

## Drawer

`NtumDrawerComponent` (`ntum-drawer`, CLI name `drawer`) uses a native modal dialog as a side panel. Set the required `title`, bind `open`/`openChange`, and project panel content. `side` accepts `right` (default) or `left`. Escape or its named close button emits `dismissed`, closes the panel, and returns focus to the previous element.

```html
<ntum-drawer title="Settings" side="right" [(open)]="showDrawer">
  <p>Project settings</p>
</ntum-drawer>
```

All ten components are exported from `ntum-ui` and the consumer's `@ntum-ui` facade. Run `npx ntum-ui add <name>` to customize a component locally and `npx ntum-ui remove <name>` to restore the packaged implementation. Keep a visible or nearby explanation for a progress indicator so users understand what is loading.

The components use their own native buttons and styles. A local override of `NtumButtonComponent` does not change actions rendered inside the official dialog, confirmation dialog, or drawer.
