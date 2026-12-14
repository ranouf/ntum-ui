# Updating and migrating NtumUI

NtumUI 1.0.0 is the first intended public release; there is no earlier public API to migrate from. For later versions, read the changelog and the release notes before upgrading.

## Applications using the local facade

Install the new package with `npx ntum-ui update ntum-ui@X.Y.Z --project <application>` or your package manager, then run `npx ntum-ui sync --project <application>` if the package was installed separately. Run `npx ntum-ui doctor --project <application>` and a production application build.

The facade continues to route unmodified components to the official npm package and keeps active local overrides. `sync` and `update` refuse to regenerate it when a local component loses its exported class, selector, or decorated input/output contract. Compare an override with `npx ntum-ui diff <component> --project <application>`, adapt the source to the new public API, and rerun `doctor` and the build.

To return to the official component, run `npx ntum-ui remove <component> --project <application>`. The CLI saves local files under `backups/` and restores the npm implementation without changing application imports. This only replaces the public export used by application code; it does not replace internal components already compiled into other npm components.

## Theme changes

Keep application-owned colors and tokens in `src/app/ntum-ui/theme/`. Compare token changes in [theming documentation](THEMING.md) when upgrading. The public package CSS is loaded before local token overrides, so local theme changes do not require rebuilding the library.
