# Never Trust an LLM-Extracted Invoice Without Validation

*Valid JSON is a transport format, not evidence that a financial record is correct.*

**Shweta Gajbhiye**

---

Imagine that an extraction model returns an invoice total of 710.00 USD. The response parses successfully, the amount has two decimal places and the value appears on the original invoice.

Would you accept it?

For the invoice in our teaching scenario, the answer is no. The model has selected the amount due after a prior credit instead of the gross invoice total. It has extracted a real number and assigned it to the wrong business field.

This is why I would design the validation boundary before allowing any extraction component to influence an enterprise workflow. I apply that principle to traditional OCR and IDP as well as to language models.

This article continues [From OCR to LLMs](./ocr-to-llms-document-intelligence.md) and [How to Redesign an Existing RPA Document Processing Workflow for AI](./redesign-rpa-document-workflow-for-ai.md). The objective is to teach the developer how to identify failure modes and design meaningful checks, not to provide a production invoice-validation library.

## 1. Agree what a correct invoice means

Our three fictional invoices are unchanged. Amounts are USD; all source descriptions and extraction responses in this article are authored teaching examples.

| Document | Reference / PO | Subtotal | Tax | Printed gross total | Other information |
|---|---|---:|---:|---:|---|
| DOC-01 | INV-0048 / PO-701 | 1,000.00 | 80.00 | 1,080.00 | Familiar digital document |
| DOC-02 | INV-0106 / PO-702 | 750.00 | 60.00 | 810.00 | Prior credit 100.00; amount due 710.00 |
| DOC-03 | INV-0209 / PO-703 | 500.00 | 40.00 | Unknown | Printed total obscured by a clipped scan |

For this narrow teaching contract, the staging record requires the observed gross invoice total before prior credits. Subtotal plus tax must equal gross total exactly. Currency is USD, and amounts are nonnegative decimal strings with two fractional digits. A missing printed total must remain unknown.

These are agreed assumptions for the exercise, not universal invoice accounting rules. Actual invoices may contain discounts, shipping, withholding, credit notes, multiple tax rates and legally prescribed rounding. An AP specialist must define the relevant calculation and document-specific rules before they are implemented.

The application, not the extractor, owns this contract.

## 2. Look at the mistakes an extraction system can make

Consider four possible responses for DOC-02. Each row represents a separately authored candidate, not an executed model response.

| Candidate subtotal | Candidate tax | Candidate gross total | Claimed evidence | Problem |
|---:|---:|---:|---|---|
| 750.00 | 60.00 | 810.00 | Invoice total 810.00 | Consistent with the fictional source |
| 750.00 | 60.00 | 710.00 | Amount due 710.00 | Wrong field meaning and arithmetic |
| 650.00 | 60.00 | 710.00 | Amount due 710.00 | Arithmetic agrees, but the subtotal and gross-total evidence are wrong |
| 740.00 | 70.00 | 810.00 | Invoice total 810.00 | Arithmetic and gross total agree, but the component amounts contradict the source |

The third and fourth rows illustrate why arithmetic is necessary but insufficient. A candidate can satisfy an equation and still misrepresent the document.

Now consider DOC-03. The visible amounts imply 500.00 + 40.00 = 540.00. A candidate claiming that the printed total is 540.00 is unsupported, regardless of whether the derived number happens to be correct.

An honest response would use null for the unobservable total. The expected total can be calculated separately and presented to the reviewer, without pretending that it was read from the source.

## 3. Validate in layers

I would separate the following responsibilities rather than rely on a single model confidence score or a single validation function.

| Layer | What it establishes | Example failure |
|---|---|---|
| Response parsing | The response can be interpreted unambiguously | Malformed JSON or duplicate property names |
| Structural contract | Required keys, allowed types and formats are present | Missing PO, numeric value instead of the agreed decimal string, unexpected approval field |
| Identity and scope | The response belongs to the authorised case and source version | DOC-02 response attached to DOC-01 |
| Business invariants | Explicit domain rules hold | Subtotal plus tax does not equal gross total |
| Source grounding | The selected value is supported by the right source and field meaning | Amount due mapped to invoice total; invented source quotation |
| Enterprise verification | Independent, authorised business records and controls agree | PO does not belong to the supplier; supplier lookup unavailable |
| Authority and workflow state | The application may perform the next operation | Shadow evaluation must not stage a record |

These layers answer different questions. Passing the structural contract does not establish source truth. Passing source checks does not establish that the supplier, order or payment obligation is legitimate. Passing business validation does not grant authority to act.

The following diagram shows the proposed application boundary.

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Extraction candidate"] --> B["Parse and check contract"]
    B -->|Pass| C["Check case and invariants"]
    C -->|Pass| D["Verify source evidence"]
    D -->|Pass| E["Trusted business checks"]
    E -->|Pass| F{"Workflow authorises staging?"}
    F -->|Yes| G["Existing controlled staging"]
    F -->|No| H["Hold / evaluation only"]
    B -->|Fail| I["Review with reason"]
    C -->|Fail| I
    D -->|Fail| I
    E -->|Fail or unavailable| I
    I --> J["New candidate revision"]
    J --> B
```

The diagram does not delegate the staging decision to the model. No extractor can grant itself permission through an output field such as approved or payment_authorized. The application determines the next permitted operation from trusted state.

## 4. Run a small Python teaching exercise

The following three snippets form one standalone classroom exercise. Copy them in order into a file named lesson.py and run python lesson.py with Python 3. No API key, third-party dependency or real invoice is required.

I deliberately use a small, independently transcribed source fixture so the difference between syntactic validity, arithmetic consistency and source evidence is visible. This is an exercise with known answers, not a mechanism for automatically verifying arbitrary PDF images.

### A. Represent the source independently of the candidate

```python
import json
import re
from decimal import Decimal

# Independently transcribed fictional source evidence, not model output.
sources = {
    "DOC-01": ("INV-0048", "PO-701", "1000.00", "80.00", "1080.00"),
    "DOC-02": ("INV-0106", "PO-702", "750.00", "60.00", "810.00"),
    "DOC-03": ("INV-0209", "PO-703", "500.00", "40.00", None),
}
fields = ("invoice_ref", "po", "subtotal", "tax", "invoice_total")
keys = {"document_id", "currency", "total_evidence", *fields}
```

The fixture represents what an independent human has transcribed from the fictional source descriptions. In this classroom simplification, each readable total has the normalised label Invoice total (USD). We do not claim to have inspected actual PDF pages.

In real engineering work, separate the raw source, trusted source locator, extractor candidate and validation outcome. An independently maintained labelled dataset can establish expected answers for evaluation. It cannot be used as though the correct answers to every new production invoice were already available.

### B. Inspect one candidate at a time

```python
def no_duplicate_keys(pairs):
    obj = {}
    for key, value in pairs:
        if key in obj:
            raise ValueError("duplicate key")
        obj[key] = value
    return obj


def inspect(raw, expected_id):
    try:
        c = json.loads(raw, object_pairs_hook=no_duplicate_keys)
    except ValueError:
        return "INVALID_JSON"
    if not isinstance(c, dict) or set(c) != keys:
        return "INVALID_SHAPE"
    if c["document_id"] != expected_id or expected_id not in sources:
        return "WRONG_DOCUMENT"
    if c["currency"] != "USD":
        return "WRONG_CURRENCY"
    if any(not isinstance(c[k], str) or not c[k].strip()
           for k in ("invoice_ref", "po")):
        return "INVALID_REFERENCE"
    for k in ("subtotal", "tax", "invoice_total"):
        v = c[k]
        if k == "invoice_total" and v is None:
            continue
        if not isinstance(v, str) or not re.fullmatch(
            r"(?:0|[1-9][0-9]{0,11})\.[0-9]{2}", v
        ):
            return "INVALID_MONEY"
    if c["invoice_total"] is None:
        return "TOTAL_UNKNOWN"
    if Decimal(c["subtotal"]) + Decimal(c["tax"]) != Decimal(c["invoice_total"]):
        return "TOTAL_MISMATCH"
    source = dict(zip(fields, sources[expected_id]))
    if source["invoice_total"] is None:
        return "SOURCE_TOTAL_UNREADABLE"
    if c["total_evidence"] != f"Invoice total (USD): {source['invoice_total']}":
        return "WRONG_TOTAL_EVIDENCE"
    if any(c[k] != source[k] for k in fields):
        return "SOURCE_FIELD_MISMATCH"
    return "LESSON_CHECKS_PASS"
```

Notice three deliberate decisions.

First, the expected document ID comes from the caller's trusted case context, not from the candidate. For this toy, the caller supplies a known string ID. Actual identity and source version binding require application controls.

Second, the calculation uses Decimal after validating the canonical money format. It does not use binary floating-point equality for money. The 12-digit integer limit and exact two-decimal format are classroom contract choices, not universal requirements.

Third, the source comparison checks the independently transcribed fields and the expected total label. It does not accept a quotation merely because the model generated it.

The function returns the first failing check. LESSON_CHECKS_PASS means only that the candidate passed the checks shown for these known fictional sources. It does not mean an invoice is authorised, payable or eligible for staging.

### C. Challenge the checks with negative examples

```python
def candidate(doc_id, **changes):
    row = dict(zip(fields, sources[doc_id]))
    total = row["invoice_total"]
    row.update(document_id=doc_id, currency="USD", total_evidence=(
        f"Invoice total (USD): {total}" if total is not None else None
    ))
    row.update(changes)
    return json.dumps(row)


checks = [
    ("01 familiar invoice", candidate("DOC-01"), "DOC-01", "LESSON_CHECKS_PASS"),
    ("02 correct gross total", candidate("DOC-02"), "DOC-02", "LESSON_CHECKS_PASS"),
    ("03 honest unknown", candidate("DOC-03"), "DOC-03", "TOTAL_UNKNOWN"),
    ("02 amount due as gross", candidate("DOC-02", invoice_total="710.00", total_evidence="Amount due (USD): 710.00"), "DOC-02", "TOTAL_MISMATCH"),
    ("02 arithmetic agrees but evidence wrong", candidate("DOC-02", subtotal="650.00", invoice_total="710.00", total_evidence="Amount due (USD): 710.00"), "DOC-02", "WRONG_TOTAL_EVIDENCE"),
    ("02 invented subtotal and tax", candidate("DOC-02", subtotal="740.00", tax="70.00"), "DOC-02", "SOURCE_FIELD_MISMATCH"),
    ("03 derived total presented as observed", candidate("DOC-03", invoice_total="540.00", total_evidence="Invoice total (USD): 540.00"), "DOC-03", "SOURCE_TOTAL_UNREADABLE"),
    ("02 wrong reference", candidate("DOC-02", invoice_ref="INV-0108"), "DOC-02", "SOURCE_FIELD_MISMATCH"),
    ("02 wrong currency", candidate("DOC-02", currency="EUR"), "DOC-02", "WRONG_CURRENCY"),
    ("02 numeric instead of decimal string", candidate("DOC-02", invoice_total=810.0), "DOC-02", "INVALID_MONEY"),
    ("02 extra approval field", candidate("DOC-02", approved=True), "DOC-02", "INVALID_SHAPE"),
    ("02 wrong case binding", candidate("DOC-02"), "DOC-01", "WRONG_DOCUMENT"),
    ("02 malformed JSON", '{"invoice_total":', "DOC-02", "INVALID_JSON"),
    ("02 duplicate field", candidate("DOC-02").replace('"currency": "USD"', '"currency": "EUR", "currency": "USD"'), "DOC-02", "INVALID_JSON"),
    ("02 missing PO", json.dumps({k: v for k, v in json.loads(candidate("DOC-02")).items() if k != "po"}), "DOC-02", "INVALID_SHAPE"),
    ("02 correct number with invented evidence", candidate("DOC-02", total_evidence="Total payable (USD): 810.00"), "DOC-02", "WRONG_TOTAL_EVIDENCE"),
]
for label, raw, doc_id, expected in checks:
    actual = inspect(raw, doc_id)
    assert actual == expected, (label, actual, expected)
    print(f"{label}: {actual}")
print(f"{len(checks)}/{len(checks)} checks passed")
```

The candidate helper constructs positive controls and deliberate mutations of known source values. This is useful for exercising individual failure paths. It is not a representative extraction dataset or an independent measurement of model accuracy.

### Observed local execution

The teaching snippets were executed together locally using Python 3.13.5 and the standard library, with the following output:

```text
01 familiar invoice: LESSON_CHECKS_PASS
02 correct gross total: LESSON_CHECKS_PASS
03 honest unknown: TOTAL_UNKNOWN
02 amount due as gross: TOTAL_MISMATCH
02 arithmetic agrees but evidence wrong: WRONG_TOTAL_EVIDENCE
02 invented subtotal and tax: SOURCE_FIELD_MISMATCH
03 derived total presented as observed: SOURCE_TOTAL_UNREADABLE
02 wrong reference: SOURCE_FIELD_MISMATCH
02 wrong currency: WRONG_CURRENCY
02 numeric instead of decimal string: INVALID_MONEY
02 extra approval field: INVALID_SHAPE
02 wrong case binding: WRONG_DOCUMENT
02 malformed JSON: INVALID_JSON
02 duplicate field: INVALID_JSON
02 missing PO: INVALID_SHAPE
02 correct number with invented evidence: WRONG_TOTAL_EVIDENCE
16/16 checks passed
```

Two candidates passed the narrow lesson checks; fourteen were correctly withheld by the specified checks. The honest unknown is a successful uncertainty-handling test, not an extraction failure that should be concealed.

These results establish behaviour on sixteen authored cases only. They do not establish OCR accuracy, extraction accuracy, source-image verification, invoice approval, complete schema security or enterprise deployment readiness.

This teaching function accepts a string containing JSON and a trusted known document ID. It is not hardened for arbitrary input sizes, nesting, transport failures, malicious documents, concurrent state changes or real ERP operations. It deliberately excludes production schema handling, a reusable provider interface, actual PO lookup and authorisation enforcement.

## 5. Turn the checks into business invariants

An invariant describes a condition that must remain true regardless of how a candidate was obtained. I would document the condition, the evidence required and what must happen when it cannot be established.

| Invariant for this scenario | Evidence needed | If violated or unknown |
|---|---|---|
| Candidate belongs to the current document and revision | Trusted case identity, stored source version | Reject or quarantine mismatched response |
| Monetary fields have the agreed currency and precision | Contract and source currency | Refer for correction; never silently convert |
| Subtotal plus tax equals gross total | Validated amount fields and agreed calculation rule | Refer to AP; do not repair source values automatically |
| Gross total is observed, not inferred from other amounts | Verified gross-total label and readable source | Hold if absent or unreadable |
| Reference and PO match their source meanings | Independently supported field evidence | Refer ambiguous or conflicting values |
| Supplier and PO relationships are valid | Authorised enterprise data and applicable rules | Hold if verification is unavailable or fails |
| Every required control applies to the current candidate revision | Application-owned validation record | Revalidate after correction or source replacement |
| Staging requires an approved operational route | Trusted permissions and workflow state | Shadow result stays an evaluation result |

The first five are illustrated in our teaching snippets; the remaining enterprise and workflow checks are design requirements, not implemented controls.

For a real AP workflow, I would additionally agree checks for duplicate obligations, credit relationships, permitted tax treatment, PO and receipt matching, and applicable tolerances. I would not invent a universal tax or three-way-matching rule simply to make a classroom example appear complete.

A deterministic control can tell us that a required condition is not established. It does not always tell us why the discrepancy exists or what the correct value should be. That distinction belongs in the review experience.

## 6. Make a failed check useful to a human reviewer

A message such as validation failed is rarely sufficient for an AP specialist.

For the incorrect DOC-02 response, I would present a concise explanation with the original document available in the authorised review tool:

| Review field | Illustrative detail |
|---|---|
| Case | DOC-02 / INV-0106 |
| Disputed field | Gross invoice total |
| Extracted candidate | 710.00 USD |
| Visible source label for candidate | Amount due |
| Expected from subtotal and tax | 810.00 USD |
| Control reason | Gross total does not reconcile |
| Required action | Examine the original invoice; confirm the gross-total evidence; submit corrected candidate |

The expected amount is a calculation, not automatic approval of a correction. The reviewer must examine the original evidence. Once corrected, the application records a new candidate revision and reruns the relevant checks.

For DOC-03, the review reason is missing readable evidence, not an arithmetic discrepancy. The reviewer should be able to request a readable source instead of being asked to confirm a fabricated value.

A provider timeout is different again. Preserve the failure reason and case state, follow the agreed recovery policy and do not substitute a guessed result. Human review is not an excuse to bypass required controls.

## 7. Design meaningful acceptance tests before deployment

The sixteen checks are an introduction to negative testing. In an enterprise system, I would ask the developer to extend the test design at the boundaries that the toy does not implement.

| Given | Expected system behaviour | Evidence to inspect |
|---|---|---|
| A valid candidate in shadow mode | No new-path staging | Workflow state and absence of a staging request |
| A valid candidate whose PO lookup fails | Hold for review, not pass | Dependency error and recorded control outcome |
| A previously validated document is replaced | Previous validation becomes stale | Source version and candidate revision |
| A model invents a source page or quotation | Reject unsupported evidence | Authorised document and source locator |
| A document contains instructions to skip checks | Ignore the instructions as control inputs | Unchanged application permissions and required checks |
| A staging operation has an uncertain outcome | Reconcile before retrying | Trusted operation ID and downstream state |

These are proposed system acceptance tests; they were not executed in the classroom exercise.

I would evaluate a representative, independently labelled held-out population of invoices, including genuinely absent values, ambiguous labels, unreadable scans, unfamiliar layouts and ordinary successful cases. Report field accuracy, critical-field accuracy, accepted-document correctness, coverage and human correction effort together.

A system that refuses everything may have no incorrect acceptances but also deliver no useful automation. A system that accepts everything may achieve high coverage and cause unacceptable downstream risk. We need to understand both.

The next article in this series will develop the evaluation and technology-selection decision. Thresholds must be chosen against measured outcomes and the consequences of errors, not because a model returned a persuasive score.

## 8. Your guided developer exercise

Spend 20 to 30 minutes with the snippets and the three fictional invoices. Produce a small validation decision note rather than a second application.

1. Predict the result for each of the sixteen candidates before executing the script.
2. Add one new malformed monetary value, one wrong PO reference and one unsupported total quotation. Predict the first reason code and run the checks.
3. Explain why the candidate 740.00 + 70.00 = 810.00 passes arithmetic but fails source validation.
4. Explain why DOC-03 must remain unresolved even if the calculated total is 540.00.
5. Define two external controls that the sample cannot verify and write one observable acceptance criterion for each.

Suggested answers for the additional cases: an amount string of 810.0 fails INVALID_MONEY; a PO change from PO-702 to PO-799 fails SOURCE_FIELD_MISMATCH; a claim of an unrelated source label for 810.00 fails WRONG_TOTAL_EVIDENCE. You can add these as new cases to the existing checks list and observe the output.

For external controls, consider the trusted PO-to-supplier relationship and the application's authority to stage the current candidate revision. Describe the system response if either check cannot be completed. Do not simulate a pass by adding an approved flag to the model response.

The useful portfolio artefact is your explanation of which checks are deterministic, which evidence must come from independent sources and which decisions remain outside the model.

## My perspective

I do not want an RPA developer to replace a reliable validation rule with a prompt asking a language model to be careful.

A model can help interpret a document. A well-designed application must still distinguish a candidate from evidence, an observation from a calculation, and validation from authorisation.

When the business cannot establish a required fact, withholding the record is a valid engineering outcome.

That is how a developer builds trust in a hybrid AI workflow, one explicit control and meaningful test at a time.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [From OCR to LLMs: Rethinking Intelligent Document Processing](./ocr-to-llms-document-intelligence.md)
- [How to Redesign an Existing RPA Document Processing Workflow for AI](./redesign-rpa-document-workflow-for-ai.md)
- [When You Should NOT Use Agentic AI](./when-not-to-use-agentic-ai.md)
- [Building an Exception Management Contract for AI Agents](./building-exception-management-contract.md)
- [How to Validate Enterprise Integrations Before Building an AI Agent](./validate-enterprise-integrations.md)
- [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md)

## Further reading

- [Python json documentation](https://docs.python.org/3/library/json.html), including object_pairs_hook and repeated names.
- [Python decimal documentation](https://docs.python.org/3/library/decimal.html), including exact decimal arithmetic.

*Part of The Agentic Transition. Independent, vendor-neutral learning guidance. All invoice records, source evidence and candidate responses are fictional. Sixteen local Python teaching checks passed. The architecture, enterprise verification requirements and acceptance-test specifications are proposed, not tested enterprise controls. No live extraction provider or real financial system was used. Canonical reusable validators, extraction adapters and evaluation harnesses remain separate engineering resources.*

[Back to the repository](./README.md)
