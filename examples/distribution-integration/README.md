# Distribution integration teaching example

Companion to [How to Validate Enterprise Integrations Before Building an AI Agent](../../validate-enterprise-integrations.md).

This example continues the fictional distribution company scenario. A read-only adapter requests order and shipment information from a local mock HTTP server, checks application scope and response identity, maps source fields, and distinguishes available, unknown and stale evidence.

## Files

| File | Purpose |
|---|---|
| adapter.py | Loopback HTTP transport, typed errors, canonical data model and validation |
| fixtures.json | Five fictional orders, including one outside the permitted region |
| test_adapter.py | Mock HTTP server, failure injection and nineteen automated tests |

## Run locally

From the repository root, using Python 3.13:

```bash
cd examples/distribution-integration
python -m unittest -v
```

No third-party packages, credentials or internet connection are needed. The suite opens a temporary server on 127.0.0.1 with an automatically allocated port. Run only in a local environment that permits loopback sockets. The synthetic bearer token is not a real secret.

## Recorded local execution

Python 3.13.5, standard library only. Command: python -m unittest -v.

```text
Ran 19 tests in 0.577s

OK
```

The elapsed time is not a benchmark.

| Tested file | Git blob SHA-1 |
|---|---|
| adapter.py | a1b60ef5cfe421266b351b15db1bb48c3f1eaab8 |
| fixtures.json | bd7aa5becbdbe0471d29b089f6ccb554d5e58c9c |
| test_adapter.py | fec5c1953ac86a20be1c79af7fbb02707963c08c |

All three hashes match the committed files. Reproduce with git hash-object adapter.py fixtures.json test_adapter.py from this directory.

## Boundaries

This example is a local teaching exercise, not a production API gateway or an independently verified provider contract. It uses fictional interfaces, a fixed loopback HTTP host, simulated bearer authentication, mock region enforcement, a trusted application scope object and a synthetic clock. It does not implement TLS, real identity or per-resource provider authorization, live data access, a strict full response schema, end-to-end deadlines, retries, telemetry or an agent. The socket timeout is not a total request deadline. Response checks do not undo a provider disclosure. Python's http.server is used only for the test harness, not deployment. No CI run, external integration, real security assessment or production release was performed. No licence change is made.
