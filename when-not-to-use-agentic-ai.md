# When You Should NOT Use Agentic AI

*Good engineering is not about maximising autonomy. It is about choosing the right level of intelligence for the problem.*

**Shweta Gajbhiye**

---

One of the most valuable lessons I would like RPA professionals to carry into Agentic AI Engineering is that predictable software remains essential.

Consider payroll validation. If the approved gross amount is 5,000.00 and deductions total 750.00, the expected net amount in a simplified calculation is 4,250.00. I do not need a language model to interpret that arithmetic. I need reliable inputs, explicit rules and a calculation I can reproduce and test.

Yet the same payroll process may include unstructured exception notes, unclear explanations and requests that require a specialist to examine supporting information. AI may help people with those tasks.

The engineering challenge is deciding exactly where intelligence belongs and where deterministic control must remain.

This article focuses on that implementation boundary. For the broader technology decision framework, see [RPA, Copilot or AI Agent?](./rpa-copilot-or-agent.md).

## 1. Understand what must remain predictable

A deterministic function produces the same result for the same inputs, rules and relevant state. A deterministic workflow can also branch based on data, without delegating the decision about which operation to perform to a language model.

Deterministic does not mean simplistic. A rules engine can incorporate complex business logic, dependencies and effective dates.

Nor does it mean automatically correct. Incorrect rules or unreliable inputs can produce consistently incorrect results.

I would keep a decision in explicit application logic when:

| Engineering condition | Example |
|---|---|
| The expected outcome is computable | Calculate an amount from approved inputs |
| A mandatory invariant must hold | A batch cannot advance while a required validation fails |
| An authoritative rule determines the outcome | Verify whether an employee belongs to the approved batch population |
| An action has consequential side effects | Record or initiate a financial transaction under approved authority |
| Reproducibility is essential | Reconstruct a validation decision from the same input and rule version |

Some of these operations may be surrounded by model-assisted investigation. The controlling decision itself should still be enforced by authorized, testable application logic.

## 2. Start with business invariants

An invariant is a condition that must hold for a system or transaction to be valid.

In a fictional payroll pre-release process, I would begin by identifying the conditions that the business and control owners require before a batch can advance.

For this teaching example, assume a single pay period, one currency, one record per employee and a trusted, independently approved employee-to-gross-amount mapping. All amounts are non-negative decimal strings with exactly two fractional digits. The simplified net calculation is gross minus total deductions.

| ID | Illustrative invariant | Behaviour when violated |
|---|---|---|
| INV-01 | Every monetary value follows the agreed decimal representation | Block the affected batch |
| INV-02 | Gross pay equals the approved gross amount | Flag the mismatch |
| INV-03 | Total deductions do not exceed gross pay | Flag the mismatch |
| INV-04 | Net pay equals gross minus deductions | Flag the mismatch |
| INV-05 | Each approved employee appears exactly once, with no extra employees | Block the batch and report membership errors |
| INV-06 | Required approval is independent of model recommendations | Prevent unauthorized release |
| INV-07 | The same approved release is not executed twice | Prevent duplicate financial effects |

These are fictional rules for demonstrating engineering techniques. They are not a complete payroll specification or guidance on tax, employment law, statutory deductions, rounding requirements or actual payroll authorization.

Real payroll can include multiple lines per employee, retroactive corrections, reimbursements, different currencies and jurisdiction-specific calculations. Those requirements would need to be defined and approved separately.

## 3. Work through a synthetic payroll batch

Assume these three records have been submitted for validation.

| Employee | Approved gross | Submitted gross | Deductions | Submitted net | Expected validation outcome |
|---|---:|---:|---:|---:|---|
| E01 | 5,000.00 | 5,000.00 | 750.00 | 4,250.00 | Valid under the example rules |
| E02 | 4,200.00 | 4,200.00 | 600.00 | 3,650.00 | Net mismatch: expected 3,600.00 |
| E03 | 3,800.00 | 3,900.00 | 500.00 | 3,400.00 | Gross mismatch: submitted gross differs from approved amount |

The third row is interesting. Its arithmetic is internally consistent, but its gross amount is wrong according to the approved source.

A system that only checks arithmetic would miss that problem.

This is why I would distinguish three types of validation:

- Representation: is the data in an acceptable format?
- Calculation: do the values satisfy the agreed mathematical rules?
- Reconciliation: do the values agree with the authoritative source?

A model's plausible explanation does not substitute for any of these checks.

## 4. Implement the validation in deterministic Python

For this small example, I would use Python's Decimal type rather than binary floating-point arithmetic for monetary values. Decimal arithmetic is not by itself a complete financial policy; precision, rounding, currency and input rules must still be agreed explicitly.

The following teaching implementation validates the five data invariants above. It assumes the surrounding application has already validated the batch schema, employee identifiers, authorized non-empty approved population, currency and pay-period scope. Malformed batch structures must be rejected by that upstream boundary, not passed through to release.

```python
from decimal import Decimal
from collections import Counter
import re


def money(value):
    if not isinstance(value, str) or not re.fullmatch(
        r"[0-9]{1,10}\.[0-9]{2}", value
    ):
        raise ValueError("invalid amount")
    return Decimal(value)


def validate(row, approved_gross):
    try:
        gross = money(row["gross"])
        deductions = money(row["deductions"])
        net = money(row["net"])
        expected = money(approved_gross)
    except (KeyError, ValueError):
        return ["INVALID_AMOUNT"]

    errors = []
    if gross != expected:
        errors.append("GROSS_MISMATCH")
    if deductions > gross:
        errors.append("DEDUCTIONS_EXCEED_GROSS")
    if net != gross - deductions:
        errors.append("NET_MISMATCH")
    return errors


def validate_batch(rows, approved):
    ids = [row["employee_id"] for row in rows]
    counts = Counter(ids)
    issues = {}

    for index, row in enumerate(rows):
        employee = ids[index]
        errors = []
        if counts[employee] > 1:
            errors.append("DUPLICATE_EMPLOYEE")
        if employee not in approved:
            errors.append("UNAPPROVED_EMPLOYEE")
        else:
            errors.extend(validate(row, approved[employee]))
        if errors:
            issues[index] = errors

    missing = sorted(set(approved) - set(ids))
    return {
        "row_errors": issues,
        "missing_employees": missing,
        "status": "BLOCKED" if issues or missing else "VALIDATED",
    }
```

The function is intentionally small. It does not calculate statutory deductions, validate whether deductions were independently approved, authenticate source data, persist an audit log, approve payment or release payroll.

Most importantly, the status VALIDATED means only that these particular checks passed. It does not mean authorized for payment.

## 5. Test the rules and reproduce the result

The following synthetic fixtures and assertions can be appended to the example above.

```python
approved = {
    "E01": "5000.00",
    "E02": "4200.00",
    "E03": "3800.00",
}

rows = [
    {
        "employee_id": "E01", "gross": "5000.00",
        "deductions": "750.00", "net": "4250.00",
    },
    {
        "employee_id": "E02", "gross": "4200.00",
        "deductions": "600.00", "net": "3650.00",
    },
    {
        "employee_id": "E03", "gross": "3900.00",
        "deductions": "500.00", "net": "3400.00",
    },
]

result = validate_batch(rows, approved)
assert result == {
    "row_errors": {1: ["NET_MISMATCH"], 2: ["GROSS_MISMATCH"]},
    "missing_employees": [],
    "status": "BLOCKED",
}

corrected = [dict(row) for row in rows]
corrected[1]["net"] = "3600.00"
corrected[2].update(gross="3800.00", net="3300.00")

assert validate_batch(corrected, approved)["status"] == "VALIDATED"

assert validate_batch(
    corrected + [corrected[0]], approved
)["row_errors"] == {
    0: ["DUPLICATE_EMPLOYEE"], 3: ["DUPLICATE_EMPLOYEE"]
}

assert validate_batch(
    corrected[:-1], approved
)["missing_employees"] == ["E03"]

assert validate(
    {**corrected[0], "gross": "5e3"}, approved["E01"]
) == ["INVALID_AMOUNT"]

assert validate(
    {**corrected[0], "deductions": "5001.00", "net": "0.00"},
    approved["E01"],
) == ["DEDUCTIONS_EXCEED_GROSS", "NET_MISMATCH"]

assert validate_batch(
    corrected + [{"employee_id": "E04"}], approved
)["row_errors"] == {3: ["UNAPPROVED_EMPLOYEE"]}

print(result)
print("7 assertions passed")
```

Save the two code blocks together as a local Python file and run it with Python 3, without disabling assertions. No third-party dependencies or model calls are required.

During preparation of this article, the equivalent validator and seven assertions were executed locally using Python 3.13.5. The assertions passed, and the original batch returned the following result:

```text
{'row_errors': {1: ['NET_MISMATCH'], 2: ['GROSS_MISMATCH']}, 'missing_employees': [], 'status': 'BLOCKED'}
7 assertions passed
```

Row indexes are zero-based. The corrected fixture represents a separate resubmission, not an automatic change to a real employee's payroll.

The tests demonstrate only these synthetic cases. They do not validate a production payroll system, the upstream schema boundary, independently approved deductions, external authorization or payment execution.

## 6. Keep the control flow fail-closed

I would design the broader workflow so that an invalid or incomplete result cannot move silently into payment processing.

```mermaid
flowchart TD
    A[Receive batch and approved reference data] --> B[Validate schema and scope]
    B -->|Valid| C[Run versioned deterministic rules]
    B -->|Invalid or unavailable| D[Block and record exception]
    C --> E{All required checks pass?}
    E -->|No| D
    D --> F[Optional AI-assisted explanation]
    F --> G[Authorized specialist reviews]
    D --> G
    G --> H[Submit corrected authorized inputs]
    H --> B
    E -->|Yes| I[Independent approval]
    I -->|Approved and unchanged| J[Idempotent release boundary]
    I -->|Rejected or changed| D
    J --> K[Execution and reconciliation]
```

The AI component is optional and exists on the exception-review path. It is not the mechanism that permits a batch to advance.

If the model is unavailable, the exception remains visible and a specialist can investigate it manually. If a mandatory validation dependency is unavailable, the batch remains blocked.

The diagram is a proposed architecture. Approval, release and reconciliation have not been implemented or tested in the teaching code.

## 7. Make business rules versioned and traceable

A predictable outcome depends on more than the source code. It also depends on the data and rules used at execution time.

I would retain a record of the relevant batch identifier, input revision, authorized reference-data revision, rule-set revision, validation result and execution identity.

For example:

```json
{
  "batch_id": "PAY-DEMO-001",
  "pay_period": "DEMO-PERIOD",
  "input_revision": "batch-r1",
  "reference_revision": "approved-r3",
  "rule_set": "demo-validation-v1",
  "validation_status": "BLOCKED",
  "exception_codes": ["NET_MISMATCH", "GROSS_MISMATCH"]
}
```

This is an illustrative audit record, not an actual execution log.

In a production design, I would bind approvals to immutable or verifiably identified batch contents and rule revisions. Changing a monetary amount after approval must invalidate the corresponding release authorization.

Business rule changes should be owned, reviewed, tested and applied to the correct effective period. A model may help draft documentation about a rule, but it should not silently reinterpret or change the approved rule.

## 8. Handle retries without duplicating financial effects

An RPA developer may recognize a familiar problem: a request is sent, a timeout occurs, and the automation does not know whether the receiving system completed the action.

Blindly retrying a financial release could create a duplicate effect.

I would design the release boundary around an idempotency key representing the authorized release, not an individual network attempt. The same approved release must retain the same key across retries.

| Observed state | Appropriate application behaviour |
|---|---|
| No release attempt exists | Proceed only after independent authorization and mandatory checks |
| Release is already completed | Return the recorded result; do not initiate another payment |
| Release is in progress | Check its recorded status; do not start an uncontrolled second attempt |
| External result is uncertain | Reconcile against the receiving system before deciding whether retry is safe |
| Batch content changes | Require a new authorized revision and prevent duplicate payment of already settled obligations |

A stable key alone is insufficient. I would require durable uniqueness enforcement, concurrency control, appropriate transactional state transitions and downstream duplicate detection or reconciliation. An external side effect cannot generally be made exactly-once merely by adding a local database flag.

An intentional correction must follow the approved adjustment process; it must not simply be treated as a new payment because a new revision identifier exists.

This is proposed engineering design, not a feature implemented by the sample validator.

## 9. Add AI only where it solves a different problem

Suppose the E03 mismatch is accompanied by a note: "Amount adjusted following manager discussion; supporting record pending."

A deterministic validator can identify that the submitted amount differs from the approved amount. It cannot establish what the note means, whether the approval actually occurred or which documents may explain the discrepancy.

A model-assisted component could help summarize the note, locate relevant authorized guidance or draft a question for the specialist.

| Task | Proposed mechanism | Decision boundary |
|---|---|---|
| Calculate and reconcile amounts | Deterministic code | Exact approved rules |
| Detect duplicate or missing employees | Deterministic code | Approved population |
| Interpret free-text exception notes | Optional model assistance | Suggest a category; do not change validated values |
| Retrieve relevant approved guidance | Search or model-assisted retrieval | Enforce access and cite sources |
| Investigate across several approved records | Consider a bounded read-only agent if adaptive lookup is justified | No payment or payroll modification tools |
| Approve corrected inputs and release | Existing authorized business process | Independent control and documented authority |

A hybrid architecture does not require every workflow to contain an agent. A model-assisted explanation within a fixed workflow may be sufficient.

For this example, an AI component might produce the following proposed output:

```json
{
  "employee_reference": "E03",
  "exception_code": "GROSS_MISMATCH",
  "note_summary": "The note refers to an adjustment with supporting evidence pending.",
  "suggested_next_step": "Ask the authorized specialist to verify the adjustment against approved records.",
  "evidence_status": "approval_not_established"
}
```

The deterministic exception status remains unchanged. The model-generated output is a recommendation, not proof of approval.

I would avoid sending full payroll records to a model simply because they are available. Use only the minimum approved information for the task and apply the organization's security, privacy and data-handling requirements.

## 10. Evaluate the hybrid system at both boundaries

The evaluation approach depends on which component is being tested.

| Component | Evaluation evidence |
|---|---|
| Deterministic validation | Exact expected outcomes, boundary inputs, duplicate and missing record tests |
| Reference data and schema | Authorized source, required field validation and scope checks |
| AI explanation | Accurate exception summary, supported recommendations and appropriate uncertainty |
| Integration boundary | AI output cannot override a validation failure or grant release authority |
| Release mechanism | Authorization binding, concurrent retry tests, uncertain-result reconciliation |
| Human review | Usable evidence, clear exception ownership and documented acceptance |

The seven executed assertions cover only the first component and selected input-format checks. All other rows describe proposed tests requiring further implementation.

For a real hybrid implementation, I would compare specialist handling effort and quality with and without AI assistance. The baseline must include review, corrections, model costs and any additional operational burden.

If the model adds no measurable value, I would remove it. The deterministic workflow should remain functional without it.

For a more detailed approach to model and trajectory evaluation, see [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md).

## My perspective

I do not believe the future of enterprise automation is a choice between deterministic software and intelligent agents.

It is the ability to combine them deliberately.

Use deterministic engineering where rules, calculations, authorization and transaction integrity must remain predictable. Use AI where interpretation, uncertainty or adaptive investigation creates a meaningful improvement. Keep the boundaries explicit and test them.

Sometimes the most important decision an Agentic AI Engineer makes is to decide that a particular task does not need an agent.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [RPA, Copilot or AI Agent?](./rpa-copilot-or-agent.md)
- [How to Design Your First AI Agent](./design-your-first-ai-agent.md)
- [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md)
- [How to Define Requirements for an AI Agent](./define-ai-agent-requirements.md)

## Further reading

- [Python decimal documentation](https://docs.python.org/3/library/decimal.html)
- [Python unittest documentation](https://docs.python.org/3/library/unittest.html)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*All payroll records and business rules are fictional and deliberately simplified. The local execution evidence applies only to the teaching validator and its seven synthetic assertions. No real payroll, statutory calculation, AI system, payment integration or enterprise deployment was tested.*

[Back to the repository](./README.md)
