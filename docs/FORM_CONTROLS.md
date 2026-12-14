# Form controls

The first form control is `NtumInputComponent` (`ntum-input`, CLI name `input`). Import it from the application-local `@ntum-ui` facade with Angular's `ReactiveFormsModule`. It implements `ControlValueAccessor` and `Validator`, so it works with typed `FormControl<string>` values and contributes its `required` rule to the parent form.

```ts
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumInputComponent } from '@ntum-ui';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, NtumInputComponent],
  template: `
    <ntum-input
      label="Name"
      [formControl]="name"
      [required]="true"
      [error]="name.touched && name.hasError('required') ? 'Enter your name' : null"
    />
  `,
})
export class ProfileComponent {
  protected readonly name = new FormControl('', { nonNullable: true });
}
```

| Input          | Type                                                            | Default   | Purpose                                                           |
| -------------- | --------------------------------------------------------------- | --------- | ----------------------------------------------------------------- |
| `label`        | `string`                                                        | Required  | Visible label associated with the native input.                   |
| `id`           | `string`                                                        | Generated | Stable input and error message IDs.                               |
| `type`         | `'text' \| 'email' \| 'password' \| 'search' \| 'tel' \| 'url'` | `'text'`  | Native input type.                                                |
| `placeholder`  | `string`                                                        | `''`      | Optional hint inside the input.                                   |
| `autocomplete` | `string \| null`                                                | `null`    | Native autocomplete token.                                        |
| `required`     | `boolean`                                                       | `false`   | Native required state and Angular validator.                      |
| `disabled`     | `boolean`                                                       | `false`   | Native disabled state; also set by the parent form.               |
| `error`        | `string \| null`                                                | `null`    | Visible alert connected by `aria-describedby` and `aria-invalid`. |

The native field retains keyboard input, focus, and autocomplete behavior. The component calls the form's touched callback on blur. Its styles use semantic theme tokens; `npx ntum-ui add input` copies the source for local customization, and `npx ntum-ui remove input` restores the package version with a backup.

## Textarea

`NtumTextareaComponent` (`ntum-textarea`, CLI name `textarea`) uses a native multiline field and the same `ControlValueAccessor` and required-validator contract. It accepts a required `label`, optional `id`, `placeholder`, `rows` (default `4`), `maxLength`, `required`, `disabled` and `error` inputs. The error appears as an alert linked to the textarea through `aria-describedby`.

```html
<ntum-textarea label="Project notes" [formControl]="notesControl" [rows]="4" />
```

Use `npx ntum-ui add textarea` to customize its source locally and `npx ntum-ui remove textarea` to restore the package version.

## Checkbox

`NtumCheckboxComponent` (`ntum-checkbox`, CLI name `checkbox`) wraps a native checkbox for `FormControl<boolean>`. It has a required `label` and optional `id`, `required`, `disabled` and `error` inputs. When required, only `true` is valid. The component exposes the native checkbox to keyboard and assistive technology users, marks the form touched on blur, and connects a visible error alert to the input.

```html
<ntum-checkbox label="Accept the terms" [formControl]="acceptedControl" [required]="true" />
```

Use `npx ntum-ui add checkbox` to customize its source locally and `npx ntum-ui remove checkbox` to restore the package version.

## Switch

`NtumSwitchComponent` (`ntum-switch`, CLI name `switch`) uses a native checkbox with `role="switch"` for a boolean on/off setting. It accepts a required `label` and optional `id`, `required`, `disabled` and `error` inputs. It supports keyboard activation, typed `FormControl<boolean>` values and native form disablement. When required, only `true` is valid.

```html
<ntum-switch label="Notifications" [formControl]="notificationsControl" />
```

Use `npx ntum-ui add switch` to customize its source locally and `npx ntum-ui remove switch` to restore the package version.

## Field and form error message

`NtumFieldComponent` (`ntum-field`, CLI name `field`) provides a visible label and optional hint around a projected control. Supply `label` and `forId`; the latter must match the projected control's HTML `id`. Optional `hint` is rendered with ID `<forId>-hint`, which the control should reference through `aria-describedby`. Set `required` when the projected control is required.

`NtumFormErrorMessageComponent` (`ntum-form-error-message`, CLI name `form-error-message`) renders a visible alert. Supply `messageId` and `message`, then reference `messageId` from the control's `aria-describedby`; set `aria-invalid="true"` on that control while the error is present. Use a space-separated `aria-describedby` value to reference both hint and error.

```html
<ntum-field label="Project code" forId="project-code" hint="Use 3 to 8 letters">
  <input
    id="project-code"
    aria-describedby="project-code-hint project-code-error"
    aria-invalid="true"
  />
</ntum-field>
<ntum-form-error-message messageId="project-code-error" message="Enter a project code" />
```

Both components are available through `@ntum-ui` and the usual `npx ntum-ui add` and `remove` commands.

## Select

`NtumSelectComponent` (`ntum-select`, CLI name `select`) wraps a native single-choice `<select>` for typed `FormControl<string>` values. It accepts a required `label`, `options: readonly NtumSelectOption[]` and optional `id`, `placeholder`, `required`, `disabled` and `error` inputs. Each option has `value`, `label` and optional `disabled`. The empty placeholder value fails validation when `required` is true. Native keyboard selection and focus behavior remain available.

```ts
import type { NtumSelectOption } from '@ntum-ui';

readonly regions: readonly NtumSelectOption[] = [
  { value: 'north', label: 'North' },
  { value: 'south', label: 'South' },
];
```

```html
<ntum-select label="Region" [options]="regions" [formControl]="regionControl" [required]="true" />
```

The `NtumSelectOption` type stays importable through `@ntum-ui` when Select is copied locally. Use `npx ntum-ui add select` and `npx ntum-ui remove select` to customize and restore its implementation.

## Radio group

`NtumRadioGroupComponent` (`ntum-radio-group`, CLI name `radio-group`) presents a native `<fieldset>` and `<legend>` with one radio per option. It accepts a required `label`, `options: readonly NtumRadioOption[]` and optional `name`, `required`, `disabled` and `error` inputs. Each option has `value`, `label` and optional `disabled`. The group supports typed `FormControl<string>` values, native keyboard navigation and required validation.

```ts
import type { NtumRadioOption } from '@ntum-ui';

readonly deliveryOptions: readonly NtumRadioOption[] = [
  { value: 'pickup', label: 'Pickup' },
  { value: 'mail', label: 'Mail' },
];
```

```html
<ntum-radio-group
  label="Delivery method"
  [options]="deliveryOptions"
  [formControl]="deliveryControl"
/>
```

The `NtumRadioOption` type remains available from `@ntum-ui` after `npx ntum-ui add radio-group`; `remove` restores the packaged implementation.

## Number input

`NtumNumberInputComponent` (`ntum-number-input`, CLI name `number-input`) uses a native numeric input with a typed `FormControl<number | null>`. Empty input produces `null`; a numeric entry produces a number. It accepts a required `label` and optional `id`, `placeholder`, `min`, `max`, `step`, `required`, `disabled` and `error` inputs. `step` defaults to `'any'`; a positive numeric step is validated from `min` or zero. The component reports `required`, `min`, `max` and `step` errors through Angular Forms, and connects visible error text to the native input.

```ts
readonly quantityControl = new FormControl<number | null>(null);
```

```html
<ntum-number-input
  label="Quantity"
  [formControl]="quantityControl"
  [min]="0"
  [max]="10"
  [step]="0.5"
/>
```

Use `npx ntum-ui add number-input` to customize the source locally and `npx ntum-ui remove number-input` to restore the packaged implementation.

## Text input

`NtumTextInputComponent` (`ntum-text-input`, CLI name `text-input`) is a dedicated single-line text field for `FormControl<string>`. It accepts a required `label` and optional `id`, `placeholder`, `autocomplete`, `minLength`, `maxLength`, `required`, `disabled` and `error` inputs. It contributes `required`, `minlength` and `maxlength` validation errors to Angular Forms. An empty optional field is valid; a required field must be nonempty. A visible error is linked to the native input.

```html
<ntum-text-input
  label="Code name"
  [formControl]="codeNameControl"
  [minLength]="3"
  [maxLength]="8"
/>
```

Use `npx ntum-ui add text-input` to customize the source locally and `npx ntum-ui remove text-input` to restore the packaged implementation.

## Email input

`NtumEmailInputComponent` (`ntum-email-input`, CLI name `email-input`) uses a native `type="email"` field with email input mode and autocomplete. It accepts a required `label` and optional `id`, `placeholder`, `required`, `disabled` and `error` inputs. It contributes Angular Forms `email` validation and, when requested, `required` validation to `FormControl<string>`. Empty optional values are valid. Visible error text is connected to the native input with `aria-describedby`.

```html
<ntum-email-input label="Contact email" [formControl]="emailControl" [required]="true" />
```

Use `npx ntum-ui add email-input` to customize the source locally and `npx ntum-ui remove email-input` to restore the packaged implementation.

## Password input

`NtumPasswordInputComponent` (`ntum-password-input`, CLI name `password-input`) uses a native password field and a separate, keyboard-accessible show/hide button. The button has a changing accessible name and pressed state; toggling visibility preserves the form value. The component accepts a required `label` and optional `id`, `placeholder`, `autocomplete` (`current-password`, `new-password` or `off`), `minLength`, `required`, `disabled` and `error` inputs. It contributes `required` and `minlength` validation errors to `FormControl<string>`.

```html
<ntum-password-input label="Account password" [formControl]="passwordControl" [minLength]="8" />
```

Use `npx ntum-ui add password-input` to customize the source locally and `npx ntum-ui remove password-input` to restore the packaged implementation.

## Phone input

`NtumPhoneInputComponent` (`ntum-phone-input`, CLI name `phone-input`) uses a native `type="tel"` field with telephone input mode and autocomplete. It accepts a required `label` and optional `id`, `placeholder`, `pattern`, `required`, `disabled` and `error` inputs. The component contributes `required` validation to `FormControl<string>`; when the application supplies a pattern, it also contributes Angular Forms `pattern` validation. No regional phone format is imposed by default.

```html
<ntum-phone-input label="Contact phone" [formControl]="phoneControl" [required]="true" />
```

Use `npx ntum-ui add phone-input` to customize the source locally and `npx ntum-ui remove phone-input` to restore the packaged implementation.

## Search input

`NtumSearchInputComponent` (`ntum-search-input`, CLI name `search-input`) uses a native search field for `FormControl<string>`. It accepts a required `label` and optional `id`, `placeholder`, `required`, `disabled` and `error` inputs. Pressing Enter emits `submitted: string`; the application can use that value to start a search. Its named Clear button sets the form value to an empty string and returns focus to the field. Required validation and linked error text are supported.

```html
<ntum-search-input
  label="Search projects"
  [formControl]="queryControl"
  (submitted)="search($event)"
/>
```

Use `npx ntum-ui add search-input` to customize the source locally and `npx ntum-ui remove search-input` to restore the packaged implementation.

## Percent input

`NtumPercentInputComponent` (`ntum-percent-input`, CLI name `percent-input`) uses a native numeric field for `FormControl<number | null>`. Values are percentages on the 0 to 100 scale: `25` means 25%, not `0.25`. The visible label and accessible name include `%`. `min` and `max` default to 0 and 100, and can be changed for other percentage ranges. `step` defaults to `'any'`. The component reports `required`, `min`, `max` and `step` validation errors and connects visible error text to the field.

```html
<ntum-percent-input label="Completion" [formControl]="completionControl" [step]="0.5" />
```

Use `npx ntum-ui add percent-input` to customize the source locally and `npx ntum-ui remove percent-input` to restore the packaged implementation.

## Money input

`NtumMoneyInputComponent` (`ntum-money-input`, CLI name `money-input`) uses a native numeric field for `FormControl<number | null>`. Values are currency **major units**: `125.75` means 125 dollars and 75 cents for `currency="CAD"`. The currency code is shown beside the field and included in its accessible name. `currency` defaults to `CAD`; `step` defaults to `0.01`, while optional `min` and `max` constrain the amount. The component reports `required`, `min`, `max` and `step` validation errors. Its `error` input shows linked alert text. Applications requiring exact accounting should convert to integer minor units at their data boundary.

```html
<ntum-money-input label="Budget" currency="CAD" [formControl]="budgetControl" [min]="0" />
```

Use `npx ntum-ui add money-input` to customize the source locally and `npx ntum-ui remove money-input` to restore the packaged implementation.

## Autocomplete

`NtumAutocompleteComponent` (`ntum-autocomplete`, CLI name `autocomplete`) is a free-text combobox for `FormControl<string>`. Pass a list of **unique** strings with `options`. As the user types, the list filters without changing the typed value to a hidden identifier. Arrow keys move through suggestions, Enter chooses the active suggestion, and Escape closes the list. A pointer can choose an option without moving focus away from the input. The component also supports `required`, `disabled`, `placeholder` and linked `error` text.

```html
<ntum-autocomplete
  label="Framework"
  [options]="frameworkOptions"
  [formControl]="frameworkControl"
/>
```

Use `npx ntum-ui add autocomplete` to customize the source locally and `npx ntum-ui remove autocomplete` to restore the packaged implementation.

## Date picker

`NtumDatePickerComponent` (`ntum-date-picker`, CLI name `date-picker`) uses the browser's native calendar input with `FormControl<string>` values in `YYYY-MM-DD` format. An empty optional value is valid. The component rejects malformed or nonexistent dates and contributes `required`, `date`, `min` and `max` errors. Optional `min` and `max` inputs use the same ISO date format. It supports `disabled` and linked `error` text.

```html
<ntum-date-picker label="Start date" [formControl]="startDateControl" min="2026-01-01" />
```

Use `npx ntum-ui add date-picker` to customize it locally and `npx ntum-ui remove date-picker` to restore the package version.

## Time picker

`NtumTimePickerComponent` (`ntum-time-picker`, CLI name `time-picker`) uses the browser's native time input with `FormControl<string>` values in 24-hour `HH:mm` format. It contributes `required`, `time`, `min` and `max` errors. Optional `min` and `max` inputs use the same time format. It supports `disabled` and linked `error` text. For a range crossing midnight, use application-level validation rather than setting a later `min` than `max`.

```html
<ntum-time-picker label="Start time" [formControl]="startTimeControl" min="09:00" />
```

Use `npx ntum-ui add time-picker` to customize it locally and `npx ntum-ui remove time-picker` to restore the package version.

## Date range picker

`NtumDateRangePickerComponent` (`ntum-date-range-picker`, CLI name `date-range-picker`) groups two native calendar inputs. Its typed form value is `NtumDateRange | null`, where `NtumDateRange` is `{ start: string; end: string }` and both strings use `YYYY-MM-DD`. Clearing both fields produces `null`. A partial range reports `dateRangeIncomplete`; malformed dates, a start after the end, and values outside optional `min` and `max` bounds have separate validation errors. The component also supports `required`, `disabled` and linked `error` text.

```ts
import type { NtumDateRange } from '@ntum-ui';

readonly tripDatesControl = new FormControl<NtumDateRange | null>(null);
```

```html
<ntum-date-range-picker label="Trip dates" [formControl]="tripDatesControl" />
```

The type remains importable from `@ntum-ui` after a local override. Use `npx ntum-ui add date-range-picker` to customize the source and `npx ntum-ui remove date-range-picker` to restore the package version.

## File upload

`NtumFileUploadComponent` (`ntum-file-upload`, CLI name `file-upload`) wraps a native file input for `FormControl<readonly File[]>`. Selecting files returns a `File[]`; clearing produces an empty array. It accepts `multiple`, `accept`, `required`, `maxFiles`, `maxSizeBytes`, `disabled` and linked `error` text. Selected filenames appear in a list and can be cleared with a named button. `accept` is a browser picker hint; applications should validate file type and content before processing or uploading. Browser security prevents assigning `File` objects to the native input programmatically, so a form value set by code appears in the filename list while the native picker remains empty.

```html
<ntum-file-upload
  label="Attachments"
  [formControl]="attachmentsControl"
  [multiple]="true"
  [maxFiles]="3"
  [maxSizeBytes]="10485760"
/>
```

Use `npx ntum-ui add file-upload` to customize the source locally and `npx ntum-ui remove file-upload` to restore the package version.
