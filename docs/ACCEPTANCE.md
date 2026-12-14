# NtumUI 1.0 acceptance audit

This checklist records verified evidence and the remaining release gate. It does not substitute for checking the public npm artifact after publication.

| Area                                 | Evidence                                                                                                                                                                        | State                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Monorepo, APF, Angular/RxJS/Tailwind | Library, docs and playground build; package contents checked in CI; reusable workspace test helper                                                                              | Verified                   |
| Theme and local facade               | Packed external Angular consumer verifies local colors, Tailwind utilities, official fallback, override and restoration                                                         | Verified                   |
| Full component catalog               | 65 registry entries, 65 live gallery panels and generated API metadata checked by lint; 91 unit tests                                                                           | Verified                   |
| Accessibility and interaction        | Native roles, labels, focus and keyboard flows exercised in unit, external consumer and desktop/mobile browser checks                                                           | Verified for covered flows |
| Documentation site                   | [GitHub Pages](https://ranouf.github.io/ntum-ui/) served the catalog, bundle and `#button-title` API deep link in Chromium; the official/local comparison passes browser checks | Verified                   |
| PR validation                        | [1.0.0 preparation PR](https://github.com/ranouf/ntum-ui/pull/23) passed build, package, unit, external consumer and browser checks on Linux                                    | Verified                   |
| Public npm 1.0.0 and provenance      | `ntum-ui` was not present on npm before release; initial npm authentication and publication are required, then the public package and a fresh consumer must be checked          | Pending                    |
| Community process                    | Contribution, private security reporting, changelog, migration and release guides are in this repository                                                                        | Prepared                   |

The tests aim at WCAG 2.2 AA behavior for applicable components. They cover representative keyboard, focus, labeling and state behavior; they are not a formal conformance certification for every component and assistive technology.

The delivery goal is complete only when the public `ntum-ui@1.0.0` registry entry, GitHub release, and `npm run test:public-consumer -- 1.0.0` have been verified. See [the release procedure](RELEASING.md).
