# Building an Exception Management Contract for AI Agents

*From exception handling concepts to reusable software interfaces.*

**Shweta Gajbhiye**

---

In a conventional RPA implementation, a queue item often carries the information required to identify a failed transaction, understand the exception and assign it for investigation.

An agentic system needs a similar contract, but with some additional responsibilities. We may need to describe an unsupported claim, an exhausted investigation budget or a denied tool request. We may also need to preserve references to evidence without transferring the underlying records.

If each agent, adapter and review application represents exceptions differently, operational teams inherit the burden of interpreting inconsistent data.

I would therefore define an exception management contract before integrating those components.

A contract is not simply a JSON response format. It is an agreement about the meaning, structure and acceptable combinations of fields exchanged between systems.

This article includes a runnable teaching implementation, a JSON Schema, synthetic payloads and executed validation tests. For the recovery strategies that inform the contract, see [How to Design Exception Handling for AI Agents](./design-exception-handling-ai-agents.md).

## 1. Define the interface boundary

Consider a workflow in which an agent attempts to retrieve evidence, encounters an exception and refers the case to a specialist.

The tool adapter, orchestrator, validation component and review service may be implemented independently. They need a common interface.

```mermaid
flowchart LR
    A[Tool adapter or validator] --> B[Application-owned event builder]
    B --> C[Schema validation]
    C --> D[Semantic validation]
    D -->|Valid| E[Accepted exception event]
    D -->|Invalid| F[Reject and record safe diagnostic]
    C -->|Invalid| F
    E --> G[Authorized routing service]
    G --> H[Owner review queue]
```

The event describes an exception and proposes a route. It does not authorize the route or execute a recovery operation.

The application constructs trusted fields using verified workflow state, adapter outcomes and policy decisions. A model may suggest a summary or classify ambiguous content, but it must not be the authority for case identity, permissions, severity, ownership or remaining budget.

The teaching validator implements the two validation stages, not the event builder, transport or routing service.

## 2. Define the information every exception needs

I would begin with a small versioned envelope rather than an unstructured exception message.

| Field | Meaning |
|---|---|
| schema_version | Version of the agreed message contract |
| event_id | Identifier for this exception event |
| case_id | Business case that requires investigation |
| correlation_id | Execution run used to associate related diagnostic events |
| occurred_at | Time the exception occurred |
| review_due_at | Proposed review deadline, not a retry deadline |
| category and code | Broad failure class and precise machine-readable reason |
| severity | Severity classification under the agreed policy |
| route | Permitted route description for the event type |
| owner_queue | Named logical destination responsible for the next step |
| remaining_recovery_attempts | Snapshot of the available recovery allowance |
| evidence_refs | Opaque references to relevant evidence |
| summary | Short, approved diagnostic description |

Case, run and event identities are deliberately separate. A single business case can have several execution runs, and each run can produce several exception events.

For a real implementation, I would generate event identifiers in a trusted producer and define their uniqueness scope. A consumer must not infer that an event is new simply because its identifier is syntactically valid.

## 3. Start with a concrete payload

Here is one of the three fictional events included in the example.

```json
{
  "schema_version": "1.0",
  "event_id": "EX-001",
  "case_id": "CASE-42",
  "correlation_id": "RUN-42",
  "occurred_at": "2026-01-01T10:00:00Z",
  "review_due_at": "2026-01-01T11:00:00Z",
  "category": "technical",
  "code": "READ_TIMEOUT",
  "severity": "error",
  "route": "RETRY_READ",
  "owner_queue": "integration-review",
  "remaining_recovery_attempts": 1,
  "evidence_refs": ["TRACE-42"],
  "summary": "Approved read timed out."
}
```

The timestamps are fictional fixture data. This event means that a read operation timed out and that the recorded state permits consideration of a retry.

It does not establish that the retry remains available now. The routing service must independently check authorization, current budget, deadline and operation safety at execution time.

A review deadline also has different semantics from an agent execution deadline. A case may remain open for human review after the original agent run has stopped.

## 4. Separate structural and semantic validation

JSON Schema is useful for declaring the shape of the payload, required fields, accepted value types and constraints.

The full [JSON Schema](./examples/exception-contract/exception.schema.json) uses Draft 2020-12. It requires all fourteen fields, rejects additional properties, restricts the version and enumerates the accepted exception codes, categories, routes and queues. It also limits identifier length, evidence count, duplicate evidence references and summary length.

For example, a fragment of the schema is:

```json
{
  "schema_version": {"const": "1.0"},
  "remaining_recovery_attempts": {
    "type": "integer",
    "minimum": 0,
    "maximum": 3
  },
  "route": {
    "enum": ["REVIEW", "RETRY_READ", "STOP_AND_REVIEW"]
  }
}
```

These are properties from the full schema, not a standalone schema document. The maximum of three recovery attempts is a teaching policy, not a universal recommendation.

Structural validity is not enough. An event may contain individually valid values that contradict each other.

| Structurally valid combination | Why semantic validation must reject it |
|---|---|
| READ_TIMEOUT with a business category | Code and category disagree |
| ACCESS_DENIED with RETRY_READ | A denied request cannot be retried under this policy |
| RETRY_READ with zero remaining attempts | Recorded recovery budget is exhausted |
| EVIDENCE_CONFLICT with only one evidence reference | Required evidence for the conflict is missing |
| Review deadline earlier than occurrence | The time relationship is inconsistent |

Some cross-field constraints could also be expressed using JSON Schema conditionals. I deliberately keep these business routing rules in a small Python policy table so that their meaning is visible to the engineering team.

Consumers must use both validation layers to enforce this contract. Using the schema alone does not enforce all the example's rules.

## 5. Implement a typed event and semantic policy

The [Python implementation](./examples/exception-contract/contract.py) uses the jsonschema library to validate the payload, then checks the exception code against an explicit policy table.

| Code | Category | Owner queue | Accepted route |
|---|---|---|---|
| APPROVAL_MISSING | business | process-review | REVIEW |
| READ_TIMEOUT | technical | integration-review | RETRY_READ or REVIEW |
| EVIDENCE_CONFLICT | evidence | evidence-review | REVIEW |
| UNSUPPORTED_CLAIM | semantic | model-review | REVIEW |
| ACCESS_DENIED | policy | security-review | STOP_AND_REVIEW |
| BUDGET_EXHAUSTED | execution | service-review | STOP_AND_REVIEW |

This is an illustrative policy for a bounded investigation. Real exception taxonomies, severity definitions and queue ownership should be agreed with accountable owners.

The implementation parses timestamps with timezone offsets and compares their actual ordering, not their string representations. It also rejects blank summaries, contradictory recovery budgets and non-critical policy denial events.

After validation, it creates a frozen Python dataclass with evidence references represented as a tuple. The parser is the intended entry point; constructing the dataclass directly would bypass validation. Python type annotations alone are not runtime validators. JSON Schema accepts mathematically integral JSON numbers, including 1.0, as integers; a consumer requiring strictly integer-typed Python values would need additional normalization or validation.

A contract failure raises a ContractError. The sample avoids echoing the full rejected payload in the error message.

## 6. Work through three synthetic events

The [example payloads](./examples/exception-contract/examples.json) demonstrate the following conditions.

| Event | Condition | Route | Queue | Remaining recovery attempts |
|---|---|---|---|---:|
| EX-001 | Approved read timed out | RETRY_READ | integration-review | 1 |
| EX-002 | Two authorized records conflict | REVIEW | evidence-review | 0 |
| EX-003 | Out-of-scope read blocked | STOP_AND_REVIEW | security-review | 0 |

These events illustrate three different types of handoff. The code validates them but does not send them to queues or perform the proposed operations.

Now imagine a producer changes EX-003's route to RETRY_READ and its remaining recovery allowance to 1. All individual fields can still satisfy the schema. The semantic policy rejects the event because access denial is incompatible with retry.

Similarly, changing EX-001's review deadline from 11:00 UTC to 11:00 at offset +02:00 places the review deadline at 09:00 UTC, earlier than its 10:00 UTC occurrence. The semantic validator rejects it.

## 7. Run the implementation and contract tests

The example is organized as follows:

```text
examples/exception-contract/
  exception.schema.json
  contract.py
  examples.json
  test_contract.py
  requirements.txt
  README.md
```

Use an isolated Python environment. The recorded execution used Python 3.13.5, jsonschema 4.26.0 and rfc3339-validator 0.1.4. The latter supports date-time format checks in the recorded environment.

```bash
cd examples/exception-contract
python -m venv .venv
# Activate the environment using the command for your OS.
python -m pip install -r requirements.txt
python -m unittest -v
```

No model API, cloud credential or enterprise integration is required. Dependency installation may require network access; the tests themselves use only local files.

The actual local execution used the already installed dependencies, rather than a fresh environment installation. The four tested source and fixture files were subsequently verified against their Git blob hashes.

## 8. Executed validation evidence

The local test run returned:

```text
Ran 15 tests in 0.003s

OK
```

The observed runtime is not a benchmark. The 15 test methods include one positive method covering all three valid fixtures and fourteen negative methods.

| Validation scenario | Result |
|---|---|
| Three valid example payloads | Pass |
| Required field missing | Pass: rejected |
| Unexpected field | Pass: rejected |
| Unknown schema version | Pass: rejected |
| Invalid timestamp | Pass: rejected |
| Incorrect deadline ordering across offsets | Pass: rejected |
| Category mismatch | Pass: rejected |
| Owner queue mismatch | Pass: rejected |
| Retry allowance exhausted | Pass: rejected |
| Unauthorized retry route after denial | Pass: rejected |
| Incorrect severity for access denial | Pass: rejected |
| Insufficient conflict evidence | Pass: rejected |
| Duplicate evidence references | Pass: rejected |
| Contradictory execution exhaustion | Pass: rejected |
| Blank diagnostic summary | Pass: rejected |

The results are local contract validation evidence, not an evaluation of model quality, enterprise authorization or successful queue delivery. The tests use synthetic events exclusively. The suite does not cover every schema constraint or possible combination; extend it before relying on the interface in a real system.

## 9. Design for versioning and compatibility

I would treat the contract as an interface between independently deployed producers and consumers.

The current schema accepts only version 1.0 and rejects unknown fields. This is intentionally strict for a teaching example, but strictness has a compatibility cost. Adding an optional field to a producer can break an older consumer if the old schema rejects additional properties.

| Change | Possible compatibility implication |
|---|---|
| Add an optional field | Older strict consumers may reject the event |
| Add a new exception code | Older routing tables may not recognize it |
| Rename a field or change its meaning | Existing integrations may fail or misinterpret it |
| Change the route for a policy denial | Requires governance review and coordinated policy migration |

For enterprise deployment, I would publish versioned schemas, agree migration rules, maintain representative producer and consumer fixtures, and test compatibility before rollout. Unknown versions should follow a controlled rejection or quarantine path rather than being interpreted using guessed defaults.

A version label does not by itself guarantee semantic compatibility.

## 10. Separate the message from the mutable workflow state

An exception event records a condition at a particular moment. The review queue, retry reservation and case resolution are mutable operational state.

I would avoid modifying the original event to represent a completed review. A consumer can associate a new lifecycle event or authorized state transition with the original event identifier.

For real delivery, the consumer also needs duplicate-event detection, durable processing state, reliable handoff and controlled reprocessing. Replaying EX-001 must not grant another recovery attempt. The live executor must reserve the remaining budget atomically and recheck current policy.

I would also validate who is allowed to produce an event, whether evidence references actually exist and whether a consumer is authorized to retrieve them. Schema-valid data is not authenticated data.

Evidence references reduce the need to duplicate documents, but they do not guarantee confidentiality. A summary may still contain sensitive information. The application must apply data minimization, sanitization, access controls and retention rules. The sample enforces only shape and selected semantic consistency, not those security guarantees.

## My perspective

An exception contract is a bridge between agentic engineering and enterprise operations.

It allows a tool adapter, orchestrator and review application to communicate a failure in a predictable way without requiring all of them to understand the internal implementation of an AI model.

For RPA professionals, this is a natural progression from transaction queues and exception types into API contracts, typed data, schema validation and distributed system design.

I would start with a small, testable interface and evolve it as actual operational requirements become clearer. The goal is not to produce more diagnostic data. It is to make exceptions understandable, actionable and safe to handle.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [How to Design Exception Handling for AI Agents](./design-exception-handling-ai-agents.md)
- [How an AI Agent Investigates a Duplicate Invoice](./ai-agent-duplicate-invoice-investigation.md)
- [How to Design Your First AI Agent](./design-your-first-ai-agent.md)

## Further reading

- [JSON Schema](https://json-schema.org/)
- [python-jsonschema documentation](https://python-jsonschema.readthedocs.io/)
- [Python dataclasses documentation](https://docs.python.org/3/library/dataclasses.html)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The example is a local, synthetic contract validator. It is not a production exception platform, security boundary or agent implementation. No enterprise integration, queue delivery, human workflow or model execution has been tested.*

[Back to the repository](./README.md)
