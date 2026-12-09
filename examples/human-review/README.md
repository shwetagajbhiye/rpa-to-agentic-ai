# Human review checkpoint teaching example

Companion to [How to Design Human-in-the-Loop Workflows for AI Agents](../../design-human-in-the-loop-workflows.md).

This local example consumes the existing exception contract and stores review checkpoints, decisions and read-only recheck reservations in SQLite. It reuses the sibling exception-contract directory without copying its schema or fixtures.

## Run

From the repository root, create and activate a Python virtual environment:

```bash
python -m venv .venv
# Activate the environment for your operating system.
python -m pip install -r examples/exception-contract/requirements.txt
cd examples/human-review
python -m unittest -v
```

No external agent, service or credential is required. Tests use temporary databases and synthetic timestamps, identities and permissions.

## Recorded execution

Python 3.13.5; jsonschema 4.26.0; rfc3339-validator 0.1.4. Dependencies were already installed locally. Command: python -m unittest -v, from examples/human-review.

```text
Ran 16 tests in 0.099s

OK
```

| File relative to examples/ | Git blob SHA-1 of tested contents |
|---|---|
| human-review/workflow.py | 2e2004b8eb2f0b67ca6d13ab4d7c965d86044694 |
| human-review/test_workflow.py | 4a50ce64e5c027418df9240c19b3f659fd5e98e2 |
| exception-contract/contract.py | 1afa69e8612b12b7d746b2616dab4237e147bf99 |
| exception-contract/exception.schema.json | 2c82ddc379f2ec7a3beb4236efb71f5040d99247 |
| exception-contract/examples.json | 96d1818d910e947a3bc56e84cf6b47123f806ef1 |

All five match the corresponding repository file contents. The duration is not a benchmark. No CI run, fresh dependency installation, external operation or crash/concurrency stress test was performed.

## Boundaries

The checkpoint represents the review subworkflow, not the complete execution state of an agent. Reopening a database is tested, not recovery from an actual process kill. Reviewer queues, identities, clock and current policy are trusted simulated inputs; they must not be supplied by untrusted clients in a real system. The code records committed transitions but does not authenticate users, check evidence access, automatically escalate expired cases, implement a real queue, or dispatch a recheck. RECHECK_RESERVED is a durable reservation, not execution. Further production controls are described in the article. No licence change is made.
