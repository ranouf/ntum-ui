# Implementation decisions and milestone tracker

## Architecture

- Angular 22.3 is the verified stable version used here. Node 24.18, TypeScript 6.0, and RxJS 7.8 fit its supported ranges.
- `packages/angular` is the only public `ntum-ui` package. It builds with `ng-packagr` in partial compilation mode and declares Angular and RxJS as peers.
- `@ntum-ui` will be a consumer-local TypeScript facade. A versioned manifest will generate explicit exports, replacing an official component export with one local export while preserving stable public types. The local components folder starts empty.
- The CLI must copy source matching the installed package version. `remove` must protect local changes and restore the npm component without changing application imports.
- Semantic CSS properties form the theme contract. Production consumer tests must verify official and local component styles, especially Tailwind utility detection from packaged components.
- The initial button uses component CSS and theme variables for its essential styling. The optional Tailwind 4 integration scans packaged components for utility classes and maps semantic tokens to utility names. The external consumer check verifies both paths.
- No code or assets from the private reference repositories will enter the public package without verified redistribution rights.

## Reference inventory

| Reference   | Generic patterns to study                                                                                                                                 | Use in NtumUI                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Emprez      | Button, input, accordion, autocomplete, calendar, date range, dropdown, field, modal, pagination, table, tabs, tooltip; component gallery and conventions | Public API, variants, gallery and screenshot workflow, reimplemented independently |
| Air Inuit   | Button, alert, date range, modal, filter bar, table, progress bar, theme toggle; Tailwind 4 and CDK usage                                                 | Design tokens, interaction patterns and tests, reimplemented independently         |
| Bastia      | Shared form, input, modal, notification, pagination and pipes                                                                                             | Additional inventory for modern Angular adaptation                                 |
| HealthPulse | README, samples, tests, changelog, releases and MIT licensing                                                                                             | Quality of documentation and release process; no business logic                    |

## Milestones

1. **Monorepo and standards — complete.** The APF package and both applications build; formatting, lint, unit and browser checks pass in CI. The packed artifact contains runtime code, types, CSS, README and license.
2. **Theme and Tailwind — complete.** Semantic light/dark tokens and an optional Tailwind integration file are packaged. An external Angular app installs the actual archive and verifies local color overrides and package-only utility detection. CI and desktop/mobile visual checks pass.
3. **CLI and local override — complete.** The versioned registry, `ng add` schematic, `init`, `list`, `add`, `remove`, `status`, `diff`, `sync`, `doctor`, and `update` are packaged. Independent Angular apps run `ng add` and direct `init` from the actual archive, starting without Tailwind. The consumer check verifies a package update from 0.0.1 to 0.0.2, npm → local override → npm restoration, unchanged imports, local-source backups, repeated initialization, multi-app selection, source protection, and generated utility CSS.
4. **Basic visual components — complete.** Button, icon button, button group, link, badge, chip, avatar, icon, card, separator, title and field value have public exports, tests, CLI templates, API documentation and live gallery examples. The external consumer installs the packed archive, imports the new components through `@ntum-ui`, overrides button and badge simultaneously, updates the package, and restores both with backups. Desktop and mobile browser checks cover the gallery in light and dark themes.
5. **Form controls — complete.** Input, text input, textarea, checkbox, switch, select, radio group, number input, percent input, money input, email input, password input, phone input, search input, autocomplete, date picker, time picker, date range picker and file upload have typed Reactive Forms integration and validation; field and form error message provide labelled structure and alerts. All twenty-one have tests, CLI source, live documentation and an external application check. The packed archive passes consumer installation and desktop/mobile gallery checks in CI.
6. **Data and navigation — complete.** Table, data grid, pagination, filter bar, active filters, tabs, accordion, breadcrumb, menu, dropdown, stepper, empty state and skeleton have public exports, tests, CLI templates and live examples. The packed archive passes an external consumer check, and desktop/mobile browser checks cover keyboard interactions.
7. **Overlays and feedback — complete.** Dialog, confirmation dialog, drawer, popover, tooltip, toast, alert, progress bar, spinner and loading overlay have public exports, tests, CLI templates, external consumer usage and live examples. The packed archive passes the external Angular consumer, and desktop/mobile browser checks cover keyboard and focus behavior.
8. **Advanced components — complete.** Calendar, date range, chart, metric card, language switcher, theme toggle, section, sidebar and toolbar have public exports, tests, CLI templates, external consumer usage and live examples. The packed archive passes the external Angular consumer, and desktop/mobile browser checks cover keyboard interaction and date selection.
9. **Interactive documentation — complete.** The 65-component live gallery has searchable category navigation, source-generated API tables, code and CLI command copying, theme and primary-color previews, installation and customization guides, and shareable hash links. The catalog generator checks exact registry/gallery coverage during lint; desktop/mobile browser checks and a GitHub Pages base-path build pass.
10. **Consumer and regression tests.** Install the actual npm archive in a separate Angular project; exercise CLI, packaging, accessibility, keyboard and visual behavior.
11. **CI/CD and public publication.** PR checks, GitHub Pages, release tags and npm Trusted Publishing; verify the public package and site.
12. **Community documentation and hardening.** Contribution, security, changelog and release guides; final 1.0 acceptance audit.

The catalog is a planning inventory, not a claim that these components exist. Each component needs an accessible public contract, tests, CLI template and live documentation before it can be marked complete.
