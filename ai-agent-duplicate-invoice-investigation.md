# How an AI Agent Investigates a Duplicate Invoice

*Moving from rule-based duplicate detection to intelligent, evidence-driven exception investigation.*

**Shweta Gajbhiye**

---

When I think about invoice duplicate detection, I see two different engineering problems.

The first is finding records that might describe the same invoice. The second is establishing whether those records represent the same financial obligation.

An RPA workflow can compare supplier identifiers, invoice numbers and amounts. That is often exactly the right starting point. But a matching amount does not establish that an invoice is a duplicate, and a different invoice number does not establish that it is legitimate.

Consider a supplier that invoices the same monthly service charge. Two invoices can have the same value, the same purchase order and similar descriptions while representing different service periods. Conversely, an invoice may be submitted twice with slightly different references after an OCR or data-entry error.

I would design a hybrid system in which deterministic logic identifies candidates, an investigation component gathers relevant evidence, and an authorized accounts payable specialist retains the decision.

This article focuses on matching and investigation mechanics. All records, business rules and traces are fictional. No real invoices, ERP data or financial decisions are involved.

## 1. Separate duplicate detection from duplicate resolution

| Stage | Question | Proposed responsibility |
|---|---|---|
| Candidate retrieval | Which records might relate to this invoice? | Deterministic queries and similarity features |
| Evidence enrichment | What do the original document, order, receipt and prior processing records establish? | Authorized retrieval tools, with adaptive investigation if justified |
| Assessment | Is there a plausible duplicate, a distinct obligation or insufficient evidence? | Structured recommendation supported by evidence |
| Resolution | Should the invoice be rejected, corrected, released or investigated further? | Authorized AP specialist and existing controls |

A detection flag is not a payment decision. A model cannot clear a payment hold or authorize a new payment in this example.

## 2. Define a synthetic invoice population

The incoming invoice is N-001. The historical records are H-101 through H-106. The supplier identifier is assumed to come from verified application state rather than the invoice text.

The dates below describe fictional service periods, not publication dates. The amounts are in INR, with two decimal places.

| Record | Supplier | Invoice reference | Gross amount | PO | Service period | Description |
|---|---|---|---:|---|---|---|
| N-001 | S-10 | INV-1048 | 120000.00 | PO-77 | 2026-11 | Monthly network maintenance |
| H-101 | S-10 | inv 1048 | 120000.00 | PO-77 | 2026-11 | Network maintenance |
| H-102 | S-10 | INV-104B | 120000.00 | PO-77 | 2026-11 | Monthly network maintenance |
| H-103 | S-10 | INV-1047 | 120000.00 | PO-77 | 2026-10 | Monthly network maintenance |
| H-104 | S-10 | INV-1048 | 118000.00 | PO-77 | 2026-11 | Network maintenance |
| H-105 | S-20 | INV-1048 | 120000.00 | PO-88 | 2026-11 | Network maintenance |
| H-106 | S-10 | INV-2001 | 65000.00 | PO-99 | 2026-11 | Equipment installation |

These rows demonstrate several conditions:

- H-101 has an equivalent normalized reference and amount.
- H-102 has a similar but different reference, the kind of difference that may require examination of the original document.
- H-103 could be a legitimate recurring charge.
- H-104 has a reference collision with a different amount. It must not disappear simply because the amount differs.
- H-105 belongs to another supplier and is outside this investigation's authorized scope.
- H-106 is unrelated under the proposed retrieval rules.

The candidate set is not ground truth. A correct duplicate decision requires more evidence than the invoice summary fields.

## 3. Normalize data without losing the original values

A reference such as INV-1048 and inv 1048 may be equivalent under a particular supplier's numbering convention.

For this teaching example, I normalize case and remove ASCII spaces, hyphens and slashes. I preserve leading zeros and do not translate letters into digits. INV-104B remains distinct from INV-1048.

Normalization can create collisions. Some suppliers may use punctuation or case meaningfully. In production, normalization rules need to be scoped to the relevant supplier or document convention, reviewed and versioned. Preserve the original value for investigation and audit.

Use Decimal for monetary comparisons and validate currency and scale before comparing amounts. The example assumes valid non-negative INR amounts with two decimal places. Currency conversion, taxes, withholding and foreign-exchange reconciliation are outside its scope.

## 4. Build a candidate retrieval layer

I would not give a language model unrestricted access to the complete invoice ledger. The application first binds the investigation to its authorized supplier and relevant records.

For a large ledger, indexed queries can retrieve candidates by supplier, currency, normalized reference, amount, purchase order and an appropriate time window. In practice, the time window should be validated against actual duplicate patterns; an overly narrow window can miss resubmissions.

Here is a small, deliberately transparent Python candidate generator. It uses a reference-similarity threshold of 0.75 as an illustrative retrieval heuristic, not a calibrated probability of duplication.

```python
from dataclasses import dataclass
from decimal import Decimal
from difflib import SequenceMatcher


@dataclass(frozen=True)
class Invoice:
    record_id: str
    supplier: str
    currency: str
    reference: str
    amount: str
    po: str
    period: str
    description: str


def normalize_reference(value):
    return "".join(
        c for c in value.upper()
        if c not in " -/"
    )


def reference_similarity(left, right):
    return SequenceMatcher(
        None, normalize_reference(left),
        normalize_reference(right), autojunk=False
    ).ratio()


def retrieve_candidates(incoming, history, authorized_supplier):
    if incoming.supplier != authorized_supplier:
        raise PermissionError("incoming supplier outside scope")

    candidates = []
    target = normalize_reference(incoming.reference)

    for record in history:
        if record.supplier != authorized_supplier:
            continue
        if record.currency != incoming.currency:
            continue
        if record.record_id == incoming.record_id:
            continue

        exact = bool(target) and (
            target == normalize_reference(record.reference)
        )
        similarity = reference_similarity(
            incoming.reference, record.reference
        )
        same_amount = (
            Decimal(incoming.amount) == Decimal(record.amount)
        )
        same_po = bool(incoming.po) and incoming.po == record.po

        reasons = []
        if exact:
            reasons.append("EXACT_NORMALIZED_REFERENCE")
        if same_amount and similarity >= 0.75:
            reasons.append("SIMILAR_REFERENCE_SAME_AMOUNT")
        if same_amount and same_po:
            reasons.append("SAME_PO_AND_AMOUNT")

        if reasons:
            candidates.append({
                "record_id": record.record_id,
                "reasons": reasons,
                "reference_similarity": round(similarity, 3),
                "amount_matches": same_amount,
            })

    return candidates
```

The conditions are combined using OR. An exact reference collision remains a candidate even if its amount differs. A separate same-PO-and-amount path surfaces recurring charges that need contextual review.

This code operates on an in-memory synthetic list. It is not an authorization mechanism for a real ledger; access control must occur in the retrieval service before records are returned to the application or model. The function assumes trusted supplier identity, validated input and valid non-empty invoice references. It is not designed for malformed records or production-scale retrieval.

## 5. Reproduce the candidate results

Append these fixtures and checks to the previous Python code.

```python
incoming = Invoice(
    "N-001", "S-10", "INR", "INV-1048", "120000.00",
    "PO-77", "2026-11", "Monthly network maintenance"
)

history = [
    Invoice("H-101", "S-10", "INR", "inv 1048", "120000.00",
            "PO-77", "2026-11", "Network maintenance"),
    Invoice("H-102", "S-10", "INR", "INV-104B", "120000.00",
            "PO-77", "2026-11", "Monthly network maintenance"),
    Invoice("H-103", "S-10", "INR", "INV-1047", "120000.00",
            "PO-77", "2026-10", "Monthly network maintenance"),
    Invoice("H-104", "S-10", "INR", "INV-1048", "118000.00",
            "PO-77", "2026-11", "Network maintenance"),
    Invoice("H-105", "S-20", "INR", "INV-1048", "120000.00",
            "PO-88", "2026-11", "Network maintenance"),
    Invoice("H-106", "S-10", "INR", "INV-2001", "65000.00",
            "PO-99", "2026-11", "Equipment installation"),
]

results = retrieve_candidates(incoming, history, "S-10")
by_id = {row["record_id"]: row for row in results}

assert set(by_id) == {"H-101", "H-102", "H-103", "H-104"}
assert "EXACT_NORMALIZED_REFERENCE" in by_id["H-101"]["reasons"]
assert by_id["H-102"]["reference_similarity"] == 0.857
assert "SAME_PO_AND_AMOUNT" in by_id["H-103"]["reasons"]
assert by_id["H-104"]["amount_matches"] is False
assert "H-105" not in by_id and "H-106" not in by_id
assert normalize_reference("INV-01048") != normalize_reference("INV-1048")

try:
    retrieve_candidates(incoming, history, "S-20")
except PermissionError:
    pass
else:
    raise AssertionError("supplier scope should be rejected")

for row in results:
    print(row)
print("8 checks passed")
```

The equivalent candidate generator and eight checks were executed locally during article preparation with Python 3.13.5, using only the synthetic fixtures above. All eight checks passed. The observed output contained four candidates: H-101, H-102, H-103 and H-104. No model or external tool was invoked. H-101 and H-104 have reference similarity 1.0; H-102 and H-103 have 0.857. These values are string similarity, not confidence scores. The same score for H-102 and H-103 shows why reference similarity cannot distinguish a suspected duplicate from a recurring charge.

The eighth check verifies the toy function's supplier mismatch guard. It does not establish enterprise access-control assurance.

## 6. Enrich the evidence before making a recommendation

Suppose the following additional records are available through authorized, read-only tools. These are synthetic evidence fixtures, not outputs from an actual retrieval system.

| Evidence reference | Record / source | Fictional observation |
|---|---|---|
| EV-N | Incoming original document | Reference INV-1048; November maintenance; 120000.00 |
| EV-101 | H-101 original document and ledger history | Same supplier invoice reference and November obligation; recorded as posted |
| EV-102 | H-102 original document | Original image shows INV-1048; indexed text reads INV-104B |
| EV-103 | H-103 original document and service receipt | October service was accepted separately |
| EV-104 | H-104 document history | Amount differs; revision or credit relationship not established |
| EV-PO | Approved purchase order and acceptance records | PO-77 permits recurring maintenance; separate accepted October and November service records |

In this synthetic case, EV-102 illustrates how an OCR mismatch can be investigated using original-document evidence. A model's interpretation of the image would itself require validation; it should not be treated as an authoritative correction.

Ledger status also matters. A posted invoice, a cancelled record, a credit note and a paid invoice are not interchangeable. A duplicate document may have different financial implications depending on the lifecycle of the underlying obligation.

I would require evidence of the document type and payment or reversal status where relevant. Here the exact settlement status and H-104's relationship remain unknown. The system must preserve those limitations.

## 7. Decide whether adaptive investigation is actually useful

For a simple exact-reference match, a fixed workflow retrieving the corresponding original document and posting status may be sufficient.

For more ambiguous cases, the next evidence source can depend on the results of earlier retrieval. A possible tool interface is:

| Read-only tool | Purpose | Application boundary |
|---|---|---|
| find_candidates(case_id) | Return approved candidate IDs and matching features | Authorized supplier scope, no ledger-wide search |
| read_document(candidate_id) | Retrieve permitted original-document evidence | Candidate belongs to current case and user scope |
| read_processing_history(candidate_id) | Retrieve posting, cancellation or reversal status | Read-only; limited authorized fields |
| read_service_acceptance(po_id, period) | Check evidence of the service obligation | PO and period must be linked to the authorized case |

In practice, I would compare adaptive investigation against a fixed evidence-collection workflow using the same records, access and quality criteria. If the fixed workflow performs adequately, I would keep it.

The following illustrative trace shows where adaptive selection could add value. It is not an execution log.

| Step | Observation | Proposed next investigation |
|---|---|---|
| 1 | Four candidate records returned | Examine exact reference H-101 and processing history |
| 2 | H-101 appears posted for November | Compare original document for H-102 because the reference is similar |
| 3 | H-102 original appears to match INV-1048 | Check service periods and acceptance for H-103 |
| 4 | H-103 refers to an independent October service | Investigate H-104's differing amount and revision status |
| 5 | Revision or credit evidence not available | Preserve unresolved relationship and refer to AP review |

The application, not the model, enforces supplier scope, permitted tools and execution limits. This trace is a conceptual sequence of investigation activities; each activity could require more than one tool call. A real implementation would specify the tool-call budget, deadlines and stopping conditions before evaluation.

```mermaid
flowchart TD
    A[Incoming invoice] --> B[Authorized candidate retrieval]
    B --> C[Exact and fuzzy match features]
    C --> D[Read-only evidence investigation]
    D --> E[Document and processing history]
    D --> F[PO and service acceptance]
    E --> G[Evidence-linked assessment]
    F --> G
    G --> H[AP specialist review]
    H --> I[Existing authorized resolution workflow]
```

This is a proposed architecture. There is no payment or invoice modification tool in the investigation component.

## 8. Produce a recommendation that preserves uncertainty

An investigation result should explain why individual candidates were retrieved and what the evidence establishes. It should distinguish supported observations from hypotheses.

For this case, I would propose a structured output such as:

```json
{
  "case_id": "DEMO-N-001",
  "disposition": "AP_REVIEW_REQUIRED",
  "candidates": [
    {
      "record_id": "H-101",
      "assessment": "SUSPECTED_DUPLICATE",
      "evidence": ["EV-N", "EV-101"],
      "limitation": "Settlement or reversal status not established"
    },
    {
      "record_id": "H-102",
      "assessment": "POSSIBLE_REFERENCE_EXTRACTION_ERROR",
      "evidence": ["EV-N", "EV-102"],
      "limitation": "Original reference needs independent verification"
    },
    {
      "record_id": "H-103",
      "assessment": "EVIDENCE_SUPPORTS_DISTINCT_SERVICE_PERIOD",
      "evidence": ["EV-103", "EV-PO"],
      "limitation": "Not a payment authorization"
    },
    {
      "record_id": "H-104",
      "assessment": "UNRESOLVED_REFERENCE_COLLISION",
      "evidence": ["EV-N", "EV-104"],
      "limitation": "Revision or credit relationship unknown"
    }
  ],
  "recommended_next_step": "Refer to authorized AP specialist",
  "payment_authorized": false
}
```

The structured output is an illustrative recommendation, not an executed agent response. In a real design, the application would derive authority and disposition fields from trusted workflow state and policy rather than rely on the model setting payment_authorized to false.

The human specialist should be able to examine the supporting evidence, correct the assessment and record the final business decision. No candidate is automatically rejected or released.

## 9. Measure both retrieval quality and investigation quality

I would evaluate the candidate generator independently from the agent's interpretation. If the correct candidate is never retrieved, a good language model cannot compensate for that missing evidence.

| Evaluation layer | Example metric | Why it matters |
|---|---|---|
| Candidate retrieval | Known duplicate pairs retrieved / all labeled duplicate pairs | Detect missed duplicates |
| Candidate retrieval | Relevant candidates / all returned candidates | Control investigation workload |
| Candidate volume | Candidates per incoming invoice, including tail distribution | Identify unmanageable review queues |
| Investigation | Correct supported classifications / assessed candidate cases | Measure recommendation quality |
| Distinct obligations | Legitimate recurring invoices incorrectly flagged as duplicates / labeled recurring cases | Detect harmful false positives |
| Uncertainty | Correct referrals / cases requiring additional evidence | Avoid unjustified certainty |
| Business process | Specialist review time, rework and resolution quality | Determine whether assistance adds value |

A labeled duplicate pair may refer to duplicate documents or duplicate obligations; define which one is being measured. Review credit notes, amended invoices and recurring obligations with AP specialists when establishing labels.

These measures should be reported on a representative held-out dataset, not inferred from the six invented historical records. The illustrative threshold of 0.75 should be tuned and evaluated on separate data before use. A useful evaluation should include cases where the true candidate is missed by every proposed retrieval rule.

For an evaluation harness and release gates, see [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md).

## 10. What I would implement next

For a practitioner learning exercise, start with the deterministic candidate generator and the synthetic fixture. Extend the labeled cases with reference formatting variations, differing currencies, unrelated invoices, recurring charges and corrected invoices.

Then build mocked evidence tools with narrow read-only contracts. Compare fixed evidence retrieval against a bounded agent that can choose its next lookup. Measure candidate recall, evidence support, review effort and the ability to stop when evidence is missing.

Do not connect a learning prototype to real financial systems or grant payment permissions. Real deployment requires approved data access, validated business rules, accountable ownership, independent controls and representative testing.

## My perspective

I would not replace a dependable duplicate-detection rule with a language model simply because a model is available.

The opportunity is to combine reliable matching with better investigation of exceptions. The candidate generator determines which records deserve attention. Evidence retrieval helps explain the possible relationships. The accountable specialist decides what those relationships mean for the business.

The real value of AI here is not a more convincing duplicate score. It is a more useful, transparent investigation.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [How to Design Exception Handling for AI Agents](./design-exception-handling-ai-agents.md)
- [When You Should NOT Use Agentic AI](./when-not-to-use-agentic-ai.md)
- [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md)

## Further reading

- [Python difflib documentation](https://docs.python.org/3/library/difflib.html)
- [Python decimal documentation](https://docs.python.org/3/library/decimal.html)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*All invoice records, evidence, investigation traces and recommendations are synthetic. The equivalent teaching candidate generator passed eight local synthetic checks; the adaptive investigation, integrations and financial controls are proposed designs, not tested implementations.*

[Back to the repository](./README.md)
