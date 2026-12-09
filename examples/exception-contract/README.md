# Exception contract teaching example

Companion to [Building an Exception Management Contract for AI Agents](../../building-exception-management-contract.md).

The example validates JSON-compatible Python dictionaries against a versioned JSON Schema and selected semantic rules, then creates a typed event. Three invented fixtures and fifteen unittest methods are included.

## Run locally

From this directory, using Python 3.13 (tested with 3.13.5):

```bash
python -m venv .venv
# Activate the environment for your operating system.
python -m pip install -r requirements.txt
python -m unittest -v
```

On macOS/Linux use `source .venv/bin/activate`; on Windows PowerShell use ` .venv\Scripts\Activate.ps1` (without the leading space). Install dependencies in the activated environment. The test execution needs no network, model API or credentials.

## Recorded test evidence

Local execution with Python 3.13.5, jsonschema 4.26.0 and rfc3339-validator 0.1.4, already installed. The command `python -m unittest -v` completed successfully: 15 tests, including three valid fixtures in one test method and fourteen rejection scenarios. No fresh dependency installation or CI run was performed.

| Tested file | Verified Git blob SHA-1 |
|---|---|
| exception.schema.json | 2c82ddc379f2ec7a3beb4236efb71f5040d99247 |
| contract.py | 1afa69e8612b12b7d746b2616dab4237e147bf99 |
| examples.json | 96d1818d910e947a3bc56e84cf6b47123f806ef1 |
| test_contract.py | 65032e6d72d27af7a043da080a391da31304501c |

The hashes match the local tested source and fixtures. Direct dependencies are pinned, but the requirements file is not a complete transitive lockfile.

## Boundaries

This example demonstrates structure and semantic consistency. It does not authenticate producers, check evidence access, enforce live retry budgets, route real events, implement duplicate-event handling or prove that a diagnostic summary is safe. Use only synthetic data for the teaching exercise. No open-source license is granted by this example; licensing is subject to the repository owner's separate decision.
