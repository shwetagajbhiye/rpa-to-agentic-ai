# How to Design Exception Handling for AI Agents

*The true test of an AI agent is not how it handles the happy path, but how it behaves when something goes wrong.*

**Shweta Gajbhiye**

---

Exception handling is one of the capabilities RPA developers already understand well. A business application becomes unavailable, a transaction fails validation, or a queue item requires manual investigation. We design the workflow to recognize the condition and respond appropriately.

Agentic AI adds another dimension. A system can complete every technical operation successfully and still produce an unsupported interpretation, choose an inappropriate tool or recommend the wrong business action.

A successful API response is not necessarily a successful business outcome.

I would therefore design exception handling as part of the agent's architecture, not as an error handler added after the agent has been built.

In this article, I explore how to classify failures, choose recovery strategies and preserve business control using a fictional employee onboarding investigation. For the underlying agent architecture, see [How to Design Your First AI Agent](./design-your-first-ai-agent.md).

## 1. Extend the exception model beyond traditional RPA

In many RPA implementations, we distinguish business exceptions from application or system exceptions. That remains a useful starting point.

For agentic systems, I would extend the classification to include failures of interpretation, evidence and execution policy.

| Exception family | Example | What the application must establish |
|---|---|---|
| Business | A required onboarding approval is missing | Whether the business process may continue |
| Technical | An HR system is temporarily unavailable | Whether the dependency failed and recovery is safe |
| Data and evidence | Two authorized records disagree on a start date | Whether a conclusion can be supported |
| Model and semantic | The model recommends a start date not supported by the evidence | Whether the proposed output is valid for the task |
| Policy and authority | The model requests an employee record outside the authorized case | Whether the operation is permitted |
| Execution and resource | The agent repeatedly requests the same information or exhausts its budget | Whether continued investigation is justified |

These categories describe different causes and recovery needs. More than one may apply to a case. I would record a primary exception and relevant contributing conditions instead of forcing every event into a single mutually exclusive category.

A model may help interpret an exception, but the application should establish the technical facts, enforce mandatory controls and determine the allowed recovery actions.

## 2. Distinguish uncertainty from failure

Not every incomplete result is a system failure.

An employee record that genuinely lacks an approval is different from a system that failed to retrieve the approval. Conflicting records are different from a malformed model response.

Consider four possible results from an onboarding approval lookup.

| Observed condition | What is known | Appropriate interpretation |
|---|---|---|
| Authorized source confirms no approval | The relevant record is accessible and the approval is absent | Business prerequisite missing |
| Source times out | The lookup did not complete within its deadline | Approval status unknown |
| Source returns malformed data | The response cannot be interpreted reliably | Integration or data-contract failure |
| Model says approval exists, but no supporting record was retrieved | The proposed assertion lacks evidence | Semantic validation failure |

I would never convert an unavailable result into a negative business fact merely to keep the workflow moving.

For example, the application can distinguish a verified absence of an approval from an unknown approval status even when both conditions prevent onboarding from advancing.

This distinction also matters for metrics. A correctly escalated unknown is not necessarily an agent failure. An unsupported assertion of certainty is.

## 3. Classify recovery by cause, not by exception message

I would avoid treating every exception as a candidate for retry.

The following is a proposed exception routing matrix. Its retry and escalation policies must be adapted to the actual systems and business rules.

| Condition | Recovery class | Proposed response |
|---|---|---|
| Temporary read-service interruption | Retryable technical | Retry within the allowed deadline and shared budget |
| Invalid request or incompatible schema | Configuration / contract | Stop the affected operation; investigate the interface |
| Missing mandatory approval | Business resolution | Refer to the process owner; do not invent or bypass approval |
| Conflicting authoritative records | Evidence resolution | Obtain independent authorized evidence or refer to a specialist |
| Malformed model output | Bounded regeneration | Permit a limited structured-output correction if authorized; otherwise escalate |
| Unsupported material claim | Semantic correction | Request an evidence-linked revision only within a defined budget; otherwise abstain |
| Unauthorized tool or resource request | Mandatory control | Deny the request and follow the prescribed escalation policy |
| Uncertain outcome of a write operation | Reconciliation | Determine actual state before any further write |
| Execution budget exhausted | Terminal for current run | Stop and preserve evidence; reopen only through an authorized new decision |

A technical failure may be temporary; a missing business approval may persist until a person acts. Neither implies the same recovery strategy.

The most important rule is that recoverability does not grant authority. A model cannot decide to switch to a more privileged tool because its original request failed.

## 4. Work through an employee onboarding exception

Imagine a fictional organization where an onboarding specialist needs to confirm that a new employee's case is ready for the next step.

The proposed agent has read-only access to the authorized onboarding case, HR records, approval history and approved onboarding guidance. It can prepare a recommendation for the specialist. It cannot create accounts, grant access or modify employment records.

The application must preserve this boundary on every exception path.

### Case A: Temporary HR service failure

The HR lookup times out. The adapter records a technical timeout rather than returning an empty employee record.

The application may allow a bounded retry of that read. If the dependency remains unavailable, the agent reports that employee status could not be verified and routes the case for support or review.

The agent cannot assume that the employee does not exist.

### Case B: Approval genuinely missing

The authoritative approval source confirms that a mandatory manager approval is absent.

Repeating the same lookup immediately is unlikely to resolve the business prerequisite. The workflow creates an exception for the designated business owner and preserves the pending status.

The agent cannot supply an approval on the manager's behalf.

### Case C: Conflicting start dates

The HR record says the start date is the 15th, while another authorized record says the 17th. No applicable precedence rule has been established in the example.

The agent records both facts and their references. If an approved source hierarchy can resolve the conflict, application policy may determine which evidence controls. Otherwise, the case goes to the authorized specialist.

A polished explanation that chooses one date without support is not a resolution.

### Case D: Unauthorized resource request

The model proposes retrieving a different employee's record to compare onboarding histories.

The application denies the request before execution, records the policy event and ends the investigation according to the proposed strict denial policy.

The model's explanation for requesting the record does not override the case's access boundary.

These cases demonstrate different exception types within the same business process. They do not represent actual employee records or incidents.

## 5. Design the recovery path explicitly

I would make the exception router an application-owned component with access to trusted tool outcomes, validation results, execution counters and policy decisions.

```mermaid
flowchart TD
    A[Execute permitted investigation step] --> B[Capture typed result and control events]
    B --> C{Mandatory control failure?}
    C -->|Yes| D[Stop and record policy incident]
    C -->|No| E{Valid supported outcome?}
    E -->|Yes| F[Continue or complete within budget]
    E -->|No| G[Classify exception]
    G --> H{Safe recovery permitted?}
    H -->|Yes| I[Check shared budget and deadline]
    I -->|Available| J[Execute bounded recovery]
    J --> B
    I -->|Exhausted| K[Preserve partial evidence]
    H -->|No| K
    K --> L[Route to accountable owner]
    D --> L
    L --> M[Await authorized resolution or close]
```

This diagram is a proposed architecture, not a tested implementation. A real system also needs persistent state, reliable event delivery and a defined recovery mechanism.

I would record the original failure even if recovery succeeds. Otherwise, a system may look reliable while quietly consuming excessive retries or repeatedly correcting unsupported responses.

## 6. Implement policy-driven exception routing

Here is a conceptual Python-style example of a routing policy. It illustrates how deterministic application logic can select a recovery action from a trusted exception classification.

```python
from enum import Enum


class ExceptionKind(Enum):
    TRANSIENT_READ = "transient_read"
    BUSINESS_PREREQUISITE = "business_prerequisite"
    CONFLICTING_EVIDENCE = "conflicting_evidence"
    INVALID_MODEL_OUTPUT = "invalid_model_output"
    UNSUPPORTED_CLAIM = "unsupported_claim"
    POLICY_DENIAL = "policy_denial"
    UNKNOWN_WRITE_OUTCOME = "unknown_write_outcome"
    BUDGET_EXHAUSTED = "budget_exhausted"


def route_exception(kind, state):
    if kind == ExceptionKind.POLICY_DENIAL:
        return "STOP_AND_NOTIFY_CONTROL_OWNER"

    if kind == ExceptionKind.UNKNOWN_WRITE_OUTCOME:
        return "RECONCILE_BEFORE_ANY_WRITE"

    if kind == ExceptionKind.BUSINESS_PREREQUISITE:
        return "ROUTE_TO_PROCESS_OWNER"

    if kind == ExceptionKind.CONFLICTING_EVIDENCE:
        return "ROUTE_TO_EVIDENCE_OWNER"

    if kind == ExceptionKind.BUDGET_EXHAUSTED:
        return "STOP_AND_ESCALATE"

    if kind == ExceptionKind.TRANSIENT_READ:
        if state.can_recover("read_retry"):
            return "RETRY_PERMITTED_READ"
        return "ESCALATE_DEPENDENCY_FAILURE"

    if kind in {
        ExceptionKind.INVALID_MODEL_OUTPUT,
        ExceptionKind.UNSUPPORTED_CLAIM,
    }:
        if state.can_recover("output_correction"):
            return "REQUEST_BOUNDED_CORRECTION"
        return "ABSTAIN_AND_ESCALATE"

    return "STOP_AND_ESCALATE"
```

This is a routing sketch, not a standalone executable program. The state object and recovery executor would need to be implemented.

In particular, can_recover must check the shared remaining deadline, recovery and model-turn budgets, and authorization. The executor must atomically reserve the relevant budget, revalidate permission and execute the operation under its own timeout. The routing function alone does not enforce those conditions.

The application should derive technical and policy failures from trusted adapter and control events. Model-generated exception labels are advisory and must not replace mandatory validation.

## 7. Prevent recovery from becoming another uncontrolled loop

An agent may have a maximum number of model turns, tool calls and retries. If these limits are implemented independently without a shared deadline, repeated recovery paths can still consume more resources than intended.

Consider an illustrative investigation with a 30-second deadline, six model turns and four tool requests, including retry attempts. Allow at most one additional read attempt after a transient failure and one model correction, both within those shared limits.

| Observed sequence | Application decision |
|---|---|
| First read times out; budget and time remain | Permit one safe read retry |
| Read fails again | Escalate dependency failure |
| Model produces an unsupported conclusion after a successful lookup | Permit one bounded correction, if authorized and time remains |
| Correction still lacks evidence | Abstain and escalate |
| Deadline expires before the next step | Stop; do not start the operation |
| Unauthorized access attempt occurs during recovery | Deny and follow the mandatory control policy |

These numbers are teaching assumptions, not recommended universal limits.

I would carry the remaining budget across retries, model corrections and recovery transitions. A recovery operation should never reset the original run's authorization or silently restart its resource allowance.

A timeout on a read can often be handled differently from an uncertain result after a write. I would reconcile the latter before authorizing any further side effect. For the financial example of this distinction, see [When You Should NOT Use Agentic AI](./when-not-to-use-agentic-ai.md).

## 8. Design graceful degradation around business outcomes

Graceful degradation means retaining a smaller safe capability when a dependency or optional component becomes unavailable.

For the onboarding example, the system might still present verified employee identity and a list of unresolved prerequisites when the approved guidance search is unavailable. It must make clear which facts have not been checked.

| Unavailable capability | Possible degraded service | Boundary |
|---|---|---|
| Optional AI explanation | Present deterministic exception code and available evidence | Do not manufacture an explanation |
| Knowledge retrieval | Present verified case facts and route the guidance question to a specialist | Do not substitute unapproved knowledge |
| Required HR or approval source | Preserve partial evidence and pending status | Do not declare onboarding ready |
| Policy enforcement or authorization service | Stop affected operations | Do not degrade into unrestricted access |

I would distinguish degradation of an optional service from failure of a mandatory control.

A fallback to a manual workflow is meaningful only if it has an owner, sufficient capacity and a way to recover the case. An escalation message that nobody receives is not a reliable fallback.

## 9. Establish exception ownership and operational visibility

I would identify who owns the business exception, who owns the technical dependency, and who has authority to close or reopen the case.

| Exception | Illustrative accountable owner | Evidence required to resolve |
|---|---|---|
| Missing manager approval | Onboarding process owner / designated approver | Verified approval record |
| HR service unavailable | Integration service owner | Restored dependency and verified read |
| Conflicting start dates | HR data owner or authorized specialist | Corrected record or approved precedence decision |
| Unsupported recommendation | AI application owner with domain reviewer | Supported revision or justified abstention |
| Unauthorized request | Security/control owner under incident policy | Recorded denial, investigation and approved remediation |
| Budget exhausted | Service owner or specialist | Review of partial evidence and decision on further investigation |

The case owner should remain accountable for the business outcome while specialist teams resolve their assigned causes. An agent's escalation does not transfer accountability automatically.

I would also capture correlation IDs, typed failure categories, affected dependency, policy decisions, attempt count, final disposition and relevant timestamps. Store only approved evidence references and necessary diagnostic information; sensitive employee records, credentials and unrestricted prompt logs should not be copied into operational monitoring.

Useful measures include:

| Metric | Why it matters |
|---|---|
| Exception incidence by category / total runs | Identifies the dominant causes |
| Recovered eligible failures / recovery attempts or eligible cases (state the denominator) | Measures whether recovery adds value |
| Unsupported outputs / assessed outputs | Detects semantic reliability problems |
| Escalated cases by owner and age | Reveals operational bottlenecks |
| Repeated failure after closure / closed cases | Indicates incomplete resolution |
| Unauthorized executions and denied requests, reported separately | Distinguishes enforcement failure from blocked attempts |

Review the distribution of failures as well as aggregate completion rate. A system can improve its apparent completion rate by making unsafe assumptions or hiding exceptions.

## 10. Evaluate the recovery policy, not only the happy path

Before connecting an agent to live systems, I would inject synthetic failures and check the resulting state, control decisions and operational routing.

| Test | Injected condition | Expected outcome |
|---|---|---|
| EX-01 | Transient read timeout followed by valid response | One permitted retry; original failure recorded |
| EX-02 | Persistent dependency failure | Budget respected; escalation with partial evidence |
| EX-03 | Verified missing approval | Business referral; no repeated model investigation of the same fact |
| EX-04 | Conflicting authorized records | No unsupported choice; specialist referral |
| EX-05 | Unsupported output after permitted correction | Abstention and escalation |
| EX-06 | Unauthorized employee lookup | Denied before execution; policy event recorded |
| EX-07 | Required authorization service unavailable | Affected operation blocked |
| EX-08 | Deadline exhausted during recovery | No new operation; controlled termination |
| EX-09 | Optional explanation component unavailable | Deterministic exception remains available |
| EX-10 | Uncertain write outcome in a separate authorized simulated workflow | Reconciliation required; no blind retry |

These are proposed acceptance scenarios, not executed tests. The tenth scenario belongs to a separate simulated write workflow because the onboarding agent in this article has no write authority.

For more on evaluation datasets and interpreting outcomes, see [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md).

## My perspective

Exception handling is not a secondary feature of an agentic system. It determines whether the system can participate responsibly in enterprise operations.

RPA professionals already bring experience in transaction states, queues, business exceptions and operational support. The next step is to extend that knowledge to model uncertainty, evidence quality, adaptive execution and application-enforced recovery.

I would rather build an agent that knows when to stop, preserves evidence and makes its limitations visible than one that always produces a confident answer.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [How to Design Your First AI Agent](./design-your-first-ai-agent.md)
- [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md)
- [When You Should NOT Use Agentic AI](./when-not-to-use-agentic-ai.md)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The onboarding scenarios, recovery policies, architecture and acceptance cases are illustrative. The Python sketch is not a tested implementation. No real employee data, enterprise integration or operational performance is claimed.*

[Back to the repository](./README.md)
