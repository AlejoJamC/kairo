# Contributing to Kairo

Kairo is open source, and contributions are welcome through pull requests against `develop`. Every change is reviewed by a maintainer before it is merged.

## Branches

| Branch | Purpose |
| --- | --- |
| `develop` | Default branch. All work starts here, and every pull request targets it. |
| `main` | Stable versions only. It receives promotion pull requests from `develop`, opened by the maintainers. |

A pull request against `main` from any other branch or author is closed automatically. Open it against `develop` instead.

Nobody pushes directly to `develop` or `main`, rewrites their history or deletes them.

## Making a change

1. Open an issue before a large change, so the approach can be agreed first.
2. Fork the repository, or create a branch if you are a collaborator, starting from `develop`.
3. Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.
4. User-facing strings need both English and Spanish.
5. Code, comments and documentation are written in English.
6. Never commit secrets, environment files or real customer data. Use invented placeholders such as `Acme` and `support@acme.com` in tests and fixtures.
7. Open the pull request against `develop` and describe what changes and how you verified it.

## Review and checks

- The CI checks (`semantic`, `verify` and `desktop`) must pass.
- A maintainer must approve the pull request. A new push after the approval needs a new approval.
- Workflows from forks run only after a maintainer approves them.

## Promotion and releases

Maintainers only:

- The **Promote** workflow opens the `develop` → `main` pull request, waits for the required checks and merges it.
- The **Release** workflow tags a commit on `main` (the latest by default) with the next `vX.Y.Z` and publishes its GitHub Release. Production is deployed from these tags.
- Release tags cannot be moved or deleted.

## Coding agents

Pull requests prepared with AI coding agents follow the same rules. The person who opens the pull request is responsible for every line in it. Agents work on their own branches and open pull requests against `develop`; they never push to `develop` or `main`, never merge, and never change repository settings, `.github/CODEOWNERS` or the workflows under `.github/workflows/`.

## Security

Do not report vulnerabilities in public issues. See [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the [Apache-2.0](LICENSE) license.
