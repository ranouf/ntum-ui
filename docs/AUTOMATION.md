# Automated dependency updates

Dependabot checks npm workspaces and GitHub Actions weekly and opens separate pull requests. The `validate` job runs formatting, linting, library and application builds, package checks, release-version tests, unit tests, packed-consumer tests, and desktop and mobile Playwright tests.

The `main` branch requires a pull request and a successful, current `validate` check, including for administrators. No approval is required for a passing update. After a Dependabot pull request passes, the auto-merge workflow queues a squash merge. Once GitHub reports the merge, it dispatches the npm release and documentation deployment workflows. Dispatching them explicitly is necessary because a merge made by `GITHUB_TOKEN` may not start `push` workflows.

Failed validation, auto-merge, npm release, or Pages deployment creates an issue assigned to `ranouf` and comments with the same diagnostic details. A rerun of the same failed workflow adds a comment to the existing open issue instead of creating another issue. The comment lists the failed jobs and steps, links to the logs, and asks for a correction. GitHub sends these notifications by email only if the account's notification preferences allow it. Configure email delivery at [GitHub notification settings](https://github.com/settings/notifications); the repository cannot enforce a personal email preference. A direct email service would need its own credentials and recipient configuration.

The workflows cover dependency and Actions updates. Changes to NtumUI component behavior still need a review against the reference projects and the component contract recorded in `REFERENCE_PARITY.md`.
