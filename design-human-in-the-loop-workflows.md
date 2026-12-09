# How to Design Human-in-the-Loop Workflows for AI Agents

*Human intervention should be an engineered capability, not simply an approval button.*

**Shweta Gajbhiye**

---

A familiar pattern in RPA is to move a failed transaction to a queue for someone to investigate. That person resolves the issue, and the automation continues under the applicable business rules.

In an agentic workflow, that handoff creates additional engineering questions.

What exactly is the human reviewing? Is the decision tied to the evidence that was presented? What happens if the application restarts while the case is waiting? Can a delayed or repeated approval cause the agent to execute an action twice?

I would design human intervention as a durable workflow transition rather than keep an agent running while it waits for a person.

This article builds directly on the [exception management contract](./building-exception-management-contract.md). It includes an executable Python and SQLite example that consumes the existing validated exception events, stores checkpoints, records human decisions and reserves an authorized read-only recheck.

All records and identities are synthetic. The example is not connected to a real agent, identity provider, queue or enterprise system.

## 1. Define what a human decision actually means

Human involvement can serve different purposes.

| Intervention pattern | What the human contributes | What the application should record |
|---|---|---|
| Clarification | Missing information or an explanation | Information supplied, source and affected case revision |
| Verification | Confirmation or correction of an evidence-based assessment | Evidence examined, result and reviewer identity |
| Authorization | Permission for a specific next operation | Allowed operation, scope, expiry and decision authority |
| Escalation | Referral to another accountable owner | Reason, destination and responsibility for follow-up |
| Closure | Decision to end the investigation | Closure reason and unresolved issues, if applicable |

These are not interchangeable. Confirmation that two records conflict does not authorize the application to modify either record.

I would distinguish a business decision from permission to continue investigation. In the teaching example, an evidence reviewer may authorize one read-only recheck of a conflict. That authorization does not establish that the conflict has been resolved.

## 2. Model the workflow as a state machine

A state machine defines which transitions are allowed from each state. It is useful when an agentic system must stop, wait and continue later without relying on conversational memory.

The example begins when the application receives an exception event requiring human review. It implements the following transitions.

| Current state | Event or decision | Next state |
|---|---|---|
| No checkpoint | Valid review-routed exception received | WAITING_REVIEW |
| WAITING_REVIEW | Authorized reviewer permits an evidence-conflict recheck | READY_TO_RESUME |
| WAITING_REVIEW | Authorized reviewer closes the investigation | CLOSED |
| WAITING_REVIEW | Authorized reviewer escalates the investigation | ESCALATED |
| READY_TO_RESUME | Authorized orchestrator reserves one recheck within the permitted window | RECHECK_RESERVED |

CLOSED, ESCALATED and RECHECK_RESERVED are terminal states for this small demonstration. They do not necessarily mean that the broader business case is complete. A real workflow would implement further transitions, such as transferring ownership or recording a recheck result.

```mermaid
stateDiagram-v2
    [*] --> WAITING_REVIEW: Valid exception and checkpoint
    WAITING_REVIEW --> READY_TO_RESUME: Authorize evidence recheck
    WAITING_REVIEW --> CLOSED: Close investigation
    WAITING_REVIEW --> ESCALATED: Refer for escalation
    READY_TO_RESUME --> RECHECK_RESERVED: Current policy permits reservation
    CLOSED --> [*]
    ESCALATED --> [*]
    RECHECK_RESERVED --> [*]
```

An access-denied exception may be reviewed, closed or escalated by an authorized security reviewer, but it cannot use the evidence-recheck transition. No human decision in this example grants new resource permissions.

An expired decision or invalid transition leaves the stored state unchanged and raises an error. The teaching implementation does not automatically expire or transfer waiting cases. A production workflow would need an explicit expiry and escalation lifecycle.

## 3. Store a checkpoint rather than keep the model running

A checkpoint is a durable representation of the state needed for a later operation.

The exception contract already supplies the event, case and correlation identifiers, evidence references, owner queue and review deadline. I would reuse that event instead of inventing another exception format.

The accompanying Python example stores three kinds of records in SQLite.

| Stored record | Contents | Purpose |
|---|---|---|
| checkpoints | Original validated event, current state, version, reviewer and decision | Recover the current investigation state |
| journal | Event ID, transition version, action, actor and timestamp | Reconstruct committed transitions |
| resumptions | Event ID, request ID, expected version and actor | Identify repeated resumption reservations |

The checkpoint stores the validated exception payload rather than serializing a live Python stack or a model's private reasoning. It is sufficient for this narrow review workflow, not a complete agent continuation checkpoint.

A larger agent might also need an approved evidence revision, tool-result references, remaining execution budgets, objective, policy version and continuation identifier. I would store only the necessary approved information and explicitly manage its retention.

The code preserves the original event. New review decisions and transitions are recorded separately.

## 4. Use the existing exception contract

The previous article includes a synthetic event, EX-002, describing conflicting records.

| Field | Fixture value |
|---|---|
| event_id | EX-002 |
| case_id | CASE-43 |
| correlation_id | RUN-43 |
| code | EVIDENCE_CONFLICT |
| route | REVIEW |
| owner_queue | evidence-review |
| evidence_refs | DOC-43A and DOC-43B |
| review_due_at | 2026-01-01T12:00:00Z |

These are fictional fixture values, including the historical-looking timestamps. The test uses an explicit synthetic clock.

The new workflow imports the existing parse_event function, validates the payload against the schema and semantic rules, and rejects events not designated for human review.

The READ_TIMEOUT fixture is routed to RETRY_READ and therefore does not enter this particular review workflow. The ACCESS_DENIED fixture can enter review, but cannot be authorized for a recheck.

Replaying the same event with identical content returns its existing checkpoint instead of resetting its state. Reusing its event identifier with changed content is rejected.

## 5. Design the human review experience

The code does not implement a review interface, but I would design one around the decision being requested.

| Review information | Why the reviewer needs it |
|---|---|
| Business case and exception code | Understand what requires attention |
| Original observations and evidence references | Inspect the actual basis of the exception |
| Unresolved question | Understand what the application cannot conclude |
| Current state and checkpoint version | Identify the revision being reviewed |
| Permitted decisions and their consequences | Avoid confusing review with unrestricted authorization |
| Review deadline and ownership | Understand the responsibility and timing |

The interface should not simply display an AI-generated conclusion and an Approve button. A reviewer must be able to inspect the available evidence, understand its limitations and choose an action appropriate to their authority.

In the example, a decision is accepted only if the reviewer belongs to the event's designated queue, the checkpoint is still waiting for review and the expected version matches the stored version.

The caller supplies simulated trusted reviewer identity and queue membership. In production these must come from authenticated, server-side identity and authorization checks, not editable client fields or a model response. Queue membership alone may not be sufficient for real case-level authority.

## 6. Prevent stale decisions and duplicate resumption

Suppose two authorized reviewers open version 1 of the same checkpoint. One authorizes a recheck, advancing the checkpoint to version 2. The other later submits a decision based on version 1.

The second decision must not overwrite the first.

I would use a version precondition, a form of optimistic concurrency control. This demonstration checks the version inside a SQLite BEGIN IMMEDIATE transaction, which serializes writers. Each accepted transition updates the state and writes its journal entry within the same database transaction.

When a continuation is requested, the application uses a separate request identifier. A repeated request with the same identifier, expected version and authorized service identity returns the existing reservation rather than creating another transition. Reusing that identifier with a conflicting version is rejected.

This implements idempotency for the database reservation only. It does not guarantee exactly-once execution of an external operation. A production dispatcher would need durable work delivery, recovery after dispatch failures and downstream idempotency or reconciliation.

## 7. Work through a controlled resumption

Here is a runnable illustration using the existing evidence-conflict fixture and a temporary database. Run it from the example directory after installing the dependencies documented below.

```python
from datetime import datetime, timezone
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from workflow import ReviewStore

fixtures = Path("../exception-contract/examples.json")
event = json.loads(fixtures.read_text(encoding="utf-8"))[1]
now = datetime(2026, 1, 1, 10, 5, tzinfo=timezone.utc)

with TemporaryDirectory() as directory:
    database = Path(directory) / "review.db"
    store = ReviewStore(database)
    paused = store.pause(event, now=now)

    # Reopen the persisted checkpoint rather than reuse memory.
    store = ReviewStore(database)
    reviewed = store.review(
        event["event_id"],
        expected_version=paused["version"],
        actor="reviewer-1",
        queues={"evidence-review"},
        decision="AUTHORIZE_RECHECK",
        now=now,
    )

    resumed = store.resume(
        event["event_id"],
        expected_version=reviewed["version"],
        request_id="REQ-1",
        actor="orchestrator",
        policy_allows=True,
        now=now,
    )

    for entry in store.history(event["event_id"]):
        print(entry["version"], entry["action"])
    print(resumed["state"])
```

Expected output:

```text
1 PAUSE
2 AUTHORIZE_RECHECK
3 RESERVE_READ_ONLY_RECHECK
RECHECK_RESERVED
```

The synthetic clock, reviewer identity and positive current-policy result are fixture inputs, not proof of actual authorization. The final state means a reservation exists. No tool call has been made, no new evidence has been collected and no record has been changed.

The automated tests exercise the same pause, review, reopen and reserve sequence and verify the stored versions and state.

## 8. Revalidate authority when resuming

A human decision is made at a particular time. The underlying permissions, evidence and business context may change before the workflow continues.

I would not treat an approval as a permanent authorization token.

In this example, the resumption service checks the following conditions:

- The caller is the simulated orchestrator identity and the current policy permits resumption.
- The checkpoint is READY_TO_RESUME and its version matches the requested version.
- The exception is an evidence conflict with a recorded AUTHORIZE_RECHECK decision.
- The current time is inside the permitted review window.
- The request has not already been reserved under conflicting parameters.

For a new reservation, all of these conditions must hold. A valid replay may return the previously recorded state without rechecking the expired review window, but it cannot create a new reservation; current service identity and policy are still checked. Returning a reservation is not permission to dispatch a fresh operation.

The sample deliberately uses the original review deadline as an additional bound on new resumption. A real design may need separate review, authorization and execution deadlines.

Before dispatching any operation, I would revalidate the current case and evidence revision, precise resource scope, permissions and live execution budget. The sample's policy_allows flag is a simulated result of that wider policy decision. It is not an implementation of it.

An expired or revoked approval needs a controlled new review, not an automatic extension.

## 9. Run the example and its tests

The code builds directly on the files introduced in the exception-contract article.

```text
examples/
  exception-contract/
    exception.schema.json
    contract.py
    examples.json
    requirements.txt
    test_contract.py
  human-review/
    workflow.py
    test_workflow.py
    README.md
```

From the repository root, create and activate an isolated Python environment, then run:

```bash
python -m pip install -r examples/exception-contract/requirements.txt
cd examples/human-review
python -m unittest -v
```

SQLite and unittest are included in the Python standard library. The example reuses the previous contract's dependencies and fixtures. It needs no external model, cloud credential or enterprise service.

The observed local run used Python 3.13.5, jsonschema 4.26.0 and rfc3339-validator 0.1.4, already installed. A fresh dependency installation was not tested.

```text
Ran 16 tests in 0.099s

OK
```

The elapsed time is an observation, not a performance benchmark.

| Validation area | Executed checks |
|---|---|
| Persistence | Reopen database and recover checkpoint; continue through review and reservation |
| Event intake | Reject invalid contract, non-review route and conflicting event identifier; preserve state on replay |
| Human decision | Reject wrong queue, stale version and expired review; prevent access-denied recheck |
| Terminal decisions | Close or escalate prevents resumption |
| Resumption controls | Require review, current policy, orchestrator identity and valid time window |
| Idempotency | Same request does not add another transition; conflicting or fresh duplicate reservations are rejected |

Sixteen test methods passed. The two new code files and the reused contract files were checked against their Git blob hashes. See the [example README](./examples/human-review/README.md) for reproducibility information.

These tests reopen a persisted SQLite database through new store instances. They do not simulate a process kill, power loss, concurrent worker race, or external tool dispatch.

## 10. Understand what production engineering would add

A local state machine is a useful starting point, but real human-agent orchestration involves more than storing a status.

| Production concern | Additional engineering needed |
|---|---|
| Reliable queue delivery | Durable work items, transactional outbox or equivalent, delivery monitoring and recovery |
| Identity and authority | Authentication, case-level permissions, role separation and current policy enforcement |
| Evidence changes | Versioned evidence and explicit approval invalidation or fresh review |
| Expired or abandoned cases | Deadline monitoring, accountable escalation and reassignment |
| Resumption execution | Worker leases, live budget reservation, operation-specific idempotency and reconciliation |
| Operational audit | Protected, appropriately retained transition records and monitoring of rejected attempts |
| Human capacity | Queue age, review workload, quality and escalation ownership |
| Failure testing | Concurrent updates, crashes, delivery duplication and revocation between reservation and dispatch |

The example journal records committed transitions, not every rejected attempt. It is not tamper-proof. The code is intended to run behind a trusted application boundary; direct access to its local database or Python methods is not a security boundary.

I would choose orchestration infrastructure based on the delivery and durability requirements rather than assume that an agent framework automatically solves these problems.

## My perspective

Human-in-the-loop design should not mean that every uncertain outcome is simply sent to a person.

It means identifying where human judgment is genuinely required, giving the reviewer usable evidence and ensuring that their decision has a precise, bounded effect on the workflow.

RPA professionals already understand queues, transaction states, operational handoffs and exception resolution. Extending those capabilities into persistent state machines, versioned checkpoints and controlled resumption is a natural next step towards Agentic AI Engineering.

I would regard an agent that pauses safely and resumes under explicit authority as a much stronger engineering demonstration than one that merely presents an approval prompt.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [How to Design Exception Handling for AI Agents](./design-exception-handling-ai-agents.md)
- [How an AI Agent Investigates a Duplicate Invoice](./ai-agent-duplicate-invoice-investigation.md)
- [Building an Exception Management Contract for AI Agents](./building-exception-management-contract.md)

## Further reading

- [Python sqlite3 documentation](https://docs.python.org/3/library/sqlite3.html)
- [SQLite transaction documentation](https://www.sqlite.org/lang_transaction.html)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The local Python and SQLite example passed sixteen synthetic tests. No actual agent, human review service, authentication system, external dispatch, financial transaction or production deployment was tested.*

[Back to the repository](./README.md)
