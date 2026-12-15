# Component audit tracker

This tracker covers every component in `packages/registry/components.json`. A recorded reference review means its behavior, public API, gallery and installed-package path have been checked against real Air Inuit or Emprez usage. It is not a claim that the entire library is complete. Pending components require a source, template, styles and usage review before the consolidated PR is merged.

| Component           | Reference review | Evidence                                |
| ------------------- | ---------------- | --------------------------------------- |
| metric-card         | Pending          |                                         |
| theme-toggle        | Pending          |                                         |
| language-switcher   | Pending          |                                         |
| section             | Pending          |                                         |
| sidebar             | Pending          |                                         |
| toolbar             | Pending          |                                         |
| calendar            | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| date-range          | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| chart               | Pending          |                                         |
| alert               | Pending          |                                         |
| progress-bar        | Pending          |                                         |
| spinner             | Pending          |                                         |
| tooltip             | Pending          |                                         |
| loading-overlay     | Pending          |                                         |
| toast               | Pending          |                                         |
| popover             | Pending          |                                         |
| dialog              | Pending          |                                         |
| confirmation-dialog | Pending          |                                         |
| drawer              | Pending          |                                         |
| pagination          | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| table               | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| data-grid           | Pending          |                                         |
| filter-bar          | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| active-filters      | Pending          |                                         |
| tabs                | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| accordion           | Pending          |                                         |
| breadcrumb          | Pending          |                                         |
| stepper             | Pending          |                                         |
| menu                | Pending          |                                         |
| dropdown            | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| empty-state         | Pending          |                                         |
| skeleton            | Pending          |                                         |
| autocomplete        | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| date-picker         | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| date-range-picker   | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| file-upload         | Pending          |                                         |
| time-picker         | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| avatar              | Pending          |                                         |
| badge               | Pending          |                                         |
| button              | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| button-group        | Pending          |                                         |
| card                | Pending          |                                         |
| checkbox            | Pending          |                                         |
| chip                | Pending          |                                         |
| field-value         | Pending          |                                         |
| email-input         | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| field               | Pending          |                                         |
| form-error-message  | Pending          |                                         |
| icon                | Pending          |                                         |
| input               | Pending          |                                         |
| link                | Pending          |                                         |
| number-input        | Pending          |                                         |
| percent-input       | Pending          |                                         |
| money-input         | Pending          |                                         |
| password-input      | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| phone-input         | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| radio-group         | Pending          |                                         |
| search-input        | Pending          |                                         |
| separator           | Pending          |                                         |
| select              | Pending          |                                         |
| switch              | Pending          |                                         |
| text-input          | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| title               | Pending          |                                         |
| textarea            | Pending          |                                         |

The master plan names 65 components. `IconButton` is intentionally absent: the user chose one Button component with a Lucide `icon` input and an accessible icon-only form.
