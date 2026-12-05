# Dependency Security Notes

## Security maintenance — 5 December 2026

The audit of the previous lockfile found one affected production package
(`next@16.4.2`) and eleven affected packages across the full tree, including
critical Windows command-injection advisories in development-only
`cross-spawn@7.0.6`. A network-enabled production build also stopped at
Next.js's security check.

The maintenance update uses Next.js and `eslint-config-next` 16.4.6 and
refreshes the affected lint dependencies, including `cross-spawn` 7.1.2
and `typescript-eslint` 8.74.0. Framework changes stay within the existing
16.4 minor release. The lockfile is the source of exact installed versions.

The former exception for `braces` is retired. No dependency-advisory
exceptions or forced transitive overrides are retained.

## Policy

- `npm audit --audit-level=high` checks **all** dependencies and fails CI
  on high or critical findings, including development tools. Registry or
  network failures also fail the check rather than being downgraded to warnings.
- Review lower-severity findings as part of maintenance. A clean audit is
  a time-sensitive registry result, not a guarantee against undiscovered issues.
- Dependabot checks npm and GitHub Actions weekly. Major version updates
  require deliberate review; minor and patch updates remain grouped separately
  for each ecosystem.
- Use `npm ci` to reproduce the committed tree. Review package and lockfile
  diffs together; run the repository checks before merging dependency changes.
- Do not use `npm audit fix --force` to make the report pass. Select compatible
  fixes and verify them instead.

## ESLint compatibility

Keep ESLint on its supported 10.x line. ESLint 9 is deprecated upstream.
The current Next.js configuration permits ESLint 10, but its React, import and
accessibility plugins still declare peer ranges ending at ESLint 9. This
pre-existing upstream mismatch produces npm peer warnings. Do not suppress
those warnings with force or legacy-peer options, or add overrides to conceal
those declarations. Verify lint with the committed versions and revisit the
peer ranges when upstream plugin releases add ESLint 10 support.

## Future exceptions

If an advisory has no compatible fix, record its advisory URL, dependency
path, affected environment, exploit prerequisites, owner and review deadline.
Use a narrowly scoped, reviewed exception if justified; do not restore a
blanket warning-only audit for the full dependency tree.
