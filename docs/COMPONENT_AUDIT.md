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
| alert               | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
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
| badge               | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| button              | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| button-group        | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| card                | Pending          |                                         |
| checkbox            | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| chip                | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| field-value         | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| email-input         | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| field               | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| form-error-message  | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| icon                | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| input               | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| link                | Pending          |                                         |
| number-input        | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| percent-input       | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| money-input         | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| password-input      | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| phone-input         | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| radio-group         | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| search-input        | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| separator           | Pending          |                                         |
| select              | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| switch              | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| text-input          | Recorded         | [Reference parity](REFERENCE_PARITY.md) |
| title               | Pending          |                                         |
| textarea            | Recorded         | [Reference parity](REFERENCE_PARITY.md) |

The master plan names 65 components. `IconButton` is intentionally absent: the user chose one Button component with a Lucide `icon` input and an accessible icon-only form. `DataGrid` was removed at the user's request because `ntum-table` supplies the full table behavior.
