# Contributing to OpenPEDD

Thank you for helping. Anyone may open an issue or a pull request; there is no contract to sign.

## Before you write

- **A question or a problem**: open an issue. Say what you did, what you expected and what happened.
- **An idea**: open an issue with who needs it, a real case, what happens today, and what result you expect.
- **A vulnerability**: do not open an issue. Write privately to a member of the [OpenPEDD organization](https://github.com/orgs/OpenPEDD/people).

OpenPEDD is built with OpenPEDD: its definition lives in [`spec/`](spec/README.md). Before adding anything, search
there, and read [`AGENTS.md`](AGENTS.md): it says where each thing goes and the rules of writing, for people and agents.

## Making a change

1. Fork the repository and cut a branch from `main`: `feat/…`, `fix/…` or `chore/…`.
2. Change the spec first, then the code it describes.
3. Write each commit title as `type(area): what changes`, for example `fix(reader): a blank cell is read as missing`.
4. Run the checks:

   ```bash
   pnpm install
   pnpm check
   pnpm test
   ```

5. Open a pull request to `main`. Its template has a **Spec** section: list every edit to `spec/`, with its reason.

If an AI agent wrote part of it, you are still its author: read it and understand it before you open the pull request.

## What happens next

The checks run on their own. A maintainer reads the pull request, and **only the maintainers, Kevin and Nacho, merge**.
Packages are published from GitHub, never from a person's machine.

What you contribute is under the repository's licenses: the code, Apache-2.0; the spec and the format, CC BY 4.0
([`DEC-02`](spec/decisions/DEC-02-licenses.md)).

Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).
