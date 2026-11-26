# Changesets

The five published packages are **fixed** together: one version, one changelog entry, released at the
same time. That is deliberate — `redrick-react` reads tokens written by `redrick-tokens`, and a
skewed pair is a support ticket, not a feature.

```bash
pnpm changeset            # describe a change; pick the packages and the bump
pnpm version-packages     # apply the bumps and rewrite the changelogs
pnpm release              # build everything, then publish
```

## Rules

- Every consumer-visible change gets a changeset; refactors and docs do not.
- `docs` and the theme studio are private and never versioned by changesets.
- Internal dependency ranges are `workspace:^`, rewritten at publish time by pnpm.
- `1.0.0` is the contract freeze: until then, breaking changes are allowed but must be called out in
  the changeset body.
