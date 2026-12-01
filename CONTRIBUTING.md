# Working on this project

## Setup

Requires Node 24.

```
npm install
npx playwright install chromium firefox
```

`npm install` also installs the git hooks.

## Branches

| Branch      | Purpose          | How it changes                            |
| ----------- | ---------------- | ----------------------------------------- |
| `main`      | Production       | Pull request from `develop` or `hotfix/*` |
| `develop`   | QA               | Pull request from `feature/*` or `fix/*`  |
| `feature/*` | Work in progress | Direct commits                            |
| `hotfix/*`  | Urgent prod fix  | Branched from `main`                      |

1. Branch from `develop`: `git switch -c feature/short-name develop`.
2. Open a pull request into `develop` and **squash merge** it when `ci-ok` is green.
3. To release, open a pull request from `develop` into `main` and use a **merge commit**.
4. After a hotfix is merged into `main`, open a pull request that brings it back to `develop`.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org): `feat: ...`, `fix: ...`, `test: ...`,
`ci: ...`, `docs: ...`, `chore: ...`.

## Checks

| When         | What runs                                                                    |
| ------------ | ---------------------------------------------------------------------------- |
| Commit       | Secret scan, lint and format check of staged files                           |
| Push         | Protected-branch guard, lint, format, Chromium tests                         |
| Pull request | Lint, format, Chromium and Firefox tests, `npm audit`, CodeQL, branch policy |

Run everything locally with `npm run check`.

## Tests

`tests/e2e` holds characterization tests of the game. Snapshots in `tests/e2e/__snapshots__`
record what the game generates for a fixed random seed. Update them
(`npx playwright test --update-snapshots`) only when a change in behavior is intended, and explain
it in the pull request.
