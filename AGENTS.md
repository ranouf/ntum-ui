# NtumUI project instructions

- Build an independent, public Angular component library. Treat private reference repositories as design and behavior references only; do not copy their code or assets.
- Use Angular standalone components, strict TypeScript, RxJS for reactive state, Tailwind CSS 4, semantic CSS tokens, and Angular CDK when appropriate. Do not use Angular Signals.
- Keep `ntum-ui` as the official APF package. Keep `@ntum-ui` as a generated, application-local TypeScript facade. A local override must preserve public imports and selectors.
- Add a component's public API, tests, theme behavior, CLI source template, and live documentation together. Use native controls and keyboard behavior where possible; target WCAG 2.2 AA.
- Before claiming a change works, run its relevant builds and tests. Validate the packed package in an external Angular consumer for any packaging or CLI change.
- Use English for code identifiers, comments, commits, and pull request descriptions. Preserve unrelated changes.
- Never report npm or GitHub Pages publication as complete without checking the public artifact.
- For components inspired by Emprez or Air Inuit, inspect the reference component class, template, styles, and actual usages before choosing NtumUI's public API. Record the intended behavior and deliberate differences in `docs/REFERENCE_PARITY.md`.
- Before merging a reference-derived component, verify its public inputs, accessibility, gallery example, local CLI override, packed external consumer, and desktop/mobile interaction. Check whether the reference uses a variant of an existing component before adding a separate one.
