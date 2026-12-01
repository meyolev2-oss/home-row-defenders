# Notes for Claude

- Workflow, branches and checks are defined in `CONTRIBUTING.md`. Never push to `main` or
  `develop` directly and never bypass hooks.
- Merge pull requests only after the owner approves.
- The repository is public: no secrets, personal data or personal email addresses.
- Run `npm run check` before opening a pull request.
- GitHub-side merges and API commits use the account email unless email privacy is on: check the
  author of every merge commit is a noreply address.
- Playwright's Firefox does not start on the owner's Windows machine; CI covers Firefox.
