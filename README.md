# OpenPEDD

**The open framework for Product Engineering Driven Development.** The spec is the single source of
truth, and everything derived from it (code, mockups, tests, API Reference, Help Center, tasks)
knows whether it is still up to date.

> **0.1.0 · beta.** The framework is specified; there is no code to install yet. Versions follow
> [SemVer](https://semver.org): while the major is 0, any minor may change the format. See the [changelog](CHANGELOG.md).

## OpenPEDD is built with OpenPEDD

Its own spec lives in [`spec/`](spec/README.md), in the format the framework defines. That is where
to start reading, and where to propose a change: a change to OpenPEDD is a delta in `spec/changes/`,
reviewed at its gates, before any code.

| Where | What |
|---|---|
| [`spec/capabilities.md`](spec/capabilities.md) | **What the framework can do**: capabilities, procedures and tools |
| [`spec/foundations/architecture/definition-map.md`](spec/foundations/architecture/definition-map.md) | **Where each thing is**: every level of a definition, from the business to the data model, what it means, where it lives and who writes it |
| [`spec/`](spec/README.md) | The spec: problem, domain, rules, architecture, one module per stage, decisions |
| `scripts/` | The checks that run on the spec today, and the seed of the `pedd` CLI |
| `workspace.yaml` | OpenPEDD's own workspace, in `mono` mode |

## Checks

```bash
pnpm install
pnpm check
```

## Contributing

Issues and pull requests are welcome, with no contract to sign: read [CONTRIBUTING.md](CONTRIBUTING.md) and the
[code of conduct](CODE_OF_CONDUCT.md).

## No telemetry

`pedd` reports nothing about its use or your project, to us or to anyone. What it measures, it writes in your project's `.pedd/` folder
([`DEC-62`](spec/decisions/DEC-62-project-open-to-others.md)).

## License

The framework code: Apache-2.0. The spec and the format: CC BY 4.0
([`DEC-02`](spec/decisions/DEC-02-licenses.md)): [`LICENSE`](LICENSE) and [`spec/LICENSE`](spec/LICENSE). The name and the logo are
not licensed ([`DEC-65`](spec/decisions/DEC-65-public-repo-and-code-checks.md)). To report a vulnerability, see [`SECURITY.md`](SECURITY.md).
