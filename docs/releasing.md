# Release

Only the two packages `@niyamkit/engine` and `@niyamkit/nepal` go to npm.

## Once, before the first release

1. Check that the name is free: the npm scope `@niyamkit`, a GitHub organization and a trademark
   search in Nepal. Another product named Niyam exists.
2. Put the repository on GitHub, and add its address as `repository`, with `directory`, to both
   `package.json` files. Turn the relative links in both package READMEs into full addresses.
3. In the settings: protect `main`, turn on private vulnerability reports and Dependabot alerts.
4. On npm, make the scope, turn on two-factor sign-in, and publish the first version by hand.

## Each time

1. `pnpm check`
2. Move the lines under **Unreleased** in `CHANGELOG.md` to the new version.
3. Set the version in `packages/nepal/src/version.ts`. `pnpm check` then names every other file that
   has to follow.
4. Look at what would be published: `pnpm --filter "./packages/{engine,nepal}" publish --dry-run`
5. Tag it, push the tag, and publish without `--dry-run`.

A change to a value is a minor version, also when it is a correction, because results change.
