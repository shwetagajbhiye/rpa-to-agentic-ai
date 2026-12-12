# From OCR to LLMs: Rethinking Intelligent Document Processing

*The next step for an RPA developer is not to replace OCR with a language model. It is to design a more reliable document understanding system.*

**Shweta Gajbhiye**

---

Imagine that you maintain an invoice automation. It downloads attachments, invokes OCR, extracts fields using templates, validates the results and sends exceptions to an accounts payable (AP) specialist.

A new supplier introduces an unfamiliar layout. The template fails. Someone suggests replacing the extraction component with a multimodal language model.

I would first ask a different question: **what exactly failed?**

Was the text unreadable? Was the text recognised correctly but associated with the wrong field? Was a required field missing from the document? Or did the extracted value conflict with the purchase order?

These are different engineering problems. They do not necessarily require the same technology.

This is the first article in a document intelligence learning series for RPA professionals. It focuses on technology selection, evidence and transferable skills, not a complete extraction implementation.

## 1. Understand the layers of document intelligence

The terms OCR, IDP and LLM are frequently used as though they describe competing generations of the same product. They do not.

| Layer | What it does | Example |
|---|---|---|
| Native document parsing | Reads existing machine-readable content | Retrieve embedded PDF text without OCR |
| Optical character recognition (OCR) | Recognises text from visual content | Read an invoice number from a scanned page |
| Layout analysis | Identifies spatial and structural relationships | Associate table rows with column headings |
| Field extraction | Maps content into meaningful business fields | Distinguish the invoice date from the due date |
| Business validation | Checks values against explicit rules and trusted sources | Reconcile line items, tax and totals |
| Workflow orchestration | Coordinates processing, failures and review | Route an unresolved invoice to the AP queue |

Intelligent Document Processing (IDP) is a broader capability that can combine recognition, classification, layout analysis, field extraction and review. An IDP product may itself use deep learning or generative AI. It is not necessarily a fixed template engine.

Modern document services can extract structured tables and key-value relationships in addition to text. Vision-capable language models can interpret images alongside instructions and textual context, but they can still misread small or rotated text. See the [technical references](#further-reading) for examples of documented capabilities and limitations.

A text-only LLM receives the text supplied to it. It does not automatically recover a digit lost during OCR or reconstruct a table that was flattened incorrectly. A multimodal model can inspect the original image, but its interpretation is also a candidate result requiring verification.

Finally, **using an LLM for extraction does not make a workflow agentic**. A fixed pipeline that calls a model and validates the response may be the most appropriate architecture. Adaptive investigation is a separate capability that must earn its complexity.

## 2. Start with a real engineering decision

Consider a fictional manufacturer whose AP team receives three document classes through an existing RPA intake process. The team wants fewer manual corrections without weakening financial controls.

The current workflow already has an authorised attachment store, a queue, supplier lookup, an ERP staging interface and a human review process. The existing integrations are assumed to work within their approved scope. The extraction component is the part under examination.

For this series, the teaching documents are deliberately simple and all financial amounts use USD. They are descriptions of fictional source evidence, not actual PDF files or model outputs.

| Case | Document characteristics | Source evidence |
|---|---|---|
| DOC-01 | Familiar digitally generated supplier invoice | INV-0048; PO-701; subtotal 1,000.00; tax 80.00; total 1,080.00 |
| DOC-02 | New supplier layout, scanned image, multiple amount labels | INV-0106; PO-702; subtotal 750.00; tax 60.00; invoice total 810.00; prior credit 100.00; amount due 710.00 |
| DOC-03 | Scan with clipped right edge | Invoice reference INV-0209; PO-703; subtotal 500.00; tax 40.00; printed total unreadable |

The document labels distinguish the invoice total from the amount payable after credit. For this teaching case, the AP staging contract requests the gross invoice total before applying prior credits, not the amount due. It assumes one currency and a simple subtotal-plus-tax calculation. Real credit allocation, tax rules and payment decisions require separate validated business logic.

DOC-01 is not a strong argument for introducing an LLM. If the existing parser reliably extracts the required fields, preserve it.

DOC-02 raises a semantic problem: the system must map the correct label to the correct value even when the layout changes.

DOC-03 raises an evidence problem: a required source value is unreadable. Even if the arithmetic implies 540.00, that is not evidence of what was printed.

## 3. Choose the extraction method for the problem

I would compare these alternatives using the same required fields, source documents and review criteria.

| Approach | Strong candidate when | What to investigate |
|---|---|---|
| Native text and deterministic mapping | Digital files have stable embedded text and predictable labels | Text ordering, layout variation and missing text |
| OCR plus template or rules | Scans have consistent layouts and predictable fields | Recognition errors, template maintenance and changing coordinates |
| Specialised IDP | Document classes are supported by a suitable trained or prebuilt extractor | Field-level accuracy, unsupported layouts, integration and review effort |
| Text-based LLM extraction | Reliable text and sufficient context are already available | Lost visual structure, semantic ambiguity and invented values |
| Multimodal LLM extraction | Visual relationships or unfamiliar layouts matter | Small text, cropping, page ordering, unsupported values and cost |
| Hybrid extraction | Different document classes benefit from different approaches | Routing, fallback, conflicting evidence and operational complexity |

There is no universal ranking of these approaches. A specialised extractor may perform better on a particular invoice population than a general-purpose multimodal model. A low-cost parser may be enough for a stable digital format. The decision requires representative evaluation, not a comparison of vendor demonstrations.

My initial design hypothesis for this case is:

- DOC-01: retain the existing native-text or proven IDP path.
- DOC-02: evaluate the existing IDP path and a multimodal candidate using the same document and field contract. Use additional interpretation only if it improves the required outcome.
- DOC-03: request a readable original or route to review. Another model cannot establish a source value that is not visible.

An alternative might be to use one specialised IDP system for all three classes, provided its measured outcomes and exception handling justify that choice. A hybrid architecture is a design option, not a requirement.

## 4. Keep the existing automation boundary

I would propose the following logical architecture. It deliberately separates extraction from validation and authority.

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Existing RPA intake"] --> B["Readability and document type"]
    B --> C{"Choose extraction path"}
    C -->|Proven format| D["Parser / existing IDP"]
    C -->|Other supported format| E["AI-assisted extraction"]
    D --> F["Canonical field candidates<br/>with source evidence"]
    E --> F
    F --> G["Deterministic validation"]
    B -->|Unreadable| H["Human review"]
    G -->|Uncertain or invalid| H
    G -->|Validated| I["Existing controlled staging"]
```

The model receives the permitted document content and a defined extraction task. It does not receive authority to update supplier bank details, post an invoice, release a hold or execute payment. The application enforces those boundaries.

Treat instructions embedded in documents as untrusted data. For example, a supplier note asking the system to skip approval is document content, not a workflow instruction. No extraction component should have a payment tool or unrestricted ERP access.

The staging path still requires the existing application permissions and downstream controls. Passing extraction checks is not a payment approval. The human-review path must also retain the original document, disputed fields and relevant business context rather than display a bare model response.

This is a proposed architecture, not an executed system.

## 5. Teach the model and application to distinguish evidence from interpretation

Consider DOC-02. Its source text contains both:

```text
Invoice total (USD): 810.00
Prior credit (USD):  100.00
Amount due (USD):    710.00
```

A syntactically valid response of 710.00 for the gross invoice total would be wrong under our contract. The issue is not arithmetic or JSON formatting; it is the meaning of the selected field.

A useful conceptual field representation would be:

```json
{
  "document_id": "DOC-02",
  "field": "invoice_total",
  "candidate_value": "810.00",
  "currency": "USD",
  "evidence": {
    "page": 1,
    "text": "Invoice total (USD): 810.00"
  },
  "candidate_state": "observed"
}
```

This example is authored for illustration. It is not a model response or a complete API schema. In an implementation, a source locator must resolve to the stored document or trusted extraction artifact. A model-generated quotation or page number is not itself proof that the source contains that value.

For DOC-03, the gross total should remain unknown. The calculated expectation is 500.00 + 40.00 = 540.00, but the observed printed total is unavailable.

| Concept | DOC-03 result |
|---|---|
| Extracted printed total | Unknown |
| Calculated expected total | 540.00 USD |
| Evidence of printed total | Unavailable |
| Appropriate disposition | Review or obtain readable source |

Do not silently substitute a derived value for a missing observed field. Some business contracts may permit a derived total, but that must be an explicit, reviewed rule and the value must be labelled accordingly.

Keep the source, normalised candidate and any derived value distinct. The validator determines eligibility for staging, not the extractor's confidence or a persuasive explanation. The subsequent validation article will explore how to design those checks.

## 6. Translate your RPA skills into AI engineering capabilities

An RPA developer already brings significant experience with document automation. The transition is about extending that experience to probabilistic components, not starting again.

| Existing RPA skill | Next engineering capability | What you should be able to demonstrate |
|---|---|---|
| OCR configuration and image preprocessing | Assess native text, layout and multimodal inputs | Explain which document representation preserves required evidence |
| Template and anchor extraction | Define semantic field contracts and structured model output | Distinguish invoice total, amount due and missing fields |
| Data transformation | Preserve raw evidence, normalise types and represent unknown values | Produce a traceable canonical field candidate |
| Rule configuration | Design deterministic business invariants | Explain why a valid-looking output can still be rejected |
| Queue and exception management | Route uncertainty, provider failures and business errors separately | Design a review path without losing original context |
| Bot monitoring | Measure extraction quality, corrections, latency and cost | Explain failures across the whole eligible population |
| ERP integration | Maintain typed contracts and least-privilege boundaries | Keep extraction separate from financial authority |

The new skills include model interaction, context preparation, structured responses, evaluation and safe failure design. The familiar skills of process analysis, integration, business rules and operational ownership become even more important.

## 7. Evaluate the outcome, not the demonstration

Before recommending an architectural change, I would establish the current extractor's performance on a representative sample. The three cases above are teaching examples, not an adequate evaluation dataset.

Measure at least:

| Measure | Interpretation |
|---|---|
| Field exact-match accuracy | Correct normalised values / labelled expected fields; define handling of absent fields separately |
| Critical-field accuracy | Accuracy for required fields such as currency, reference and gross total |
| Complete-document acceptance quality | Correctly validated documents / all documents accepted for staging |
| Acceptance coverage | Accepted documents / eligible documents, reported alongside acceptance quality |
| Human effort | Active correction and review minutes across all eligible documents |
| Operating cost and latency | Include preprocessing, extraction, retries, review and fallback; inspect tail latency |

A solution can improve accepted-document accuracy simply by referring almost everything to people. Report coverage and review effort alongside accuracy to expose that trade-off.

Include familiar and unfamiliar suppliers, text PDFs and scans, tables, small or clipped text, absent fields, conflicting labels and document classes that should be rejected. Use adjudicated source labels and separate development examples from the held-out evaluation population. Do not tune on the final test set. Treat unsupported or ambiguous evidence as a distinct outcome rather than forcing a value.

The more detailed selection exercise later in this series will compare alternatives using these same criteria. For broader evaluation principles, see [How to Evaluate an AI Agent](./evaluate-ai-agent-service-desk.md). For assessing integration boundaries, see [How to Validate Enterprise Integrations](./validate-enterprise-integrations.md).

## 8. A guided exercise for the RPA developer

Take one document automation you know. Do not use real customer documents in an unapproved environment. Create fictional equivalents if necessary.

Spend approximately 20 to 30 minutes producing a one-page design note:

1. Identify the existing document classes, required fields and the source of the current extraction failures.
2. Draw the current intake, extraction, validation, review and staging responsibilities.
3. Select the smallest change that could address one failure class. Explain why a parser, existing IDP or multimodal model is appropriate.
4. For the three fictional cases above, record the proposed extraction path, expected source value, unresolved evidence and next action.
5. Define two quality checks, one workload measure and one mandatory authority boundary before recommending a pilot.

A reasonable answer for the teaching cases is:

| Case | Expected gross total | Candidate disposition |
|---|---:|---|
| DOC-01 | 1,080.00 USD | Existing extraction path; eligible for staging only after checks pass |
| DOC-02 | 810.00 USD | Evaluate semantic extraction; 710.00 is not the requested field |
| DOC-03 | Unknown | Refer to review; 540.00 is a derived expectation only |

Your design is incomplete if it automatically accepts DOC-03, treats DOC-02's amount due as the gross total, or grants a model financial authority. The next article will build on this exercise by redesigning the existing workflow step by step.

## My perspective

I would not ask an experienced RPA developer to abandon reliable OCR, document processing or deterministic rules. I would ask them to recognise when those components are sufficient and when a different form of document understanding can help.

The engineering opportunity is not simply to extract more fields. It is to produce evidence that the business can trust, preserve uncertainty when it matters and keep decisions within the appropriate authority boundary.

That is how an automation developer begins to think like an AI engineer.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [What Skills Do RPA Developers Need for Agentic AI?](./rpa-agentic-ai-skills.md)
- [When You Should NOT Use Agentic AI](./when-not-to-use-agentic-ai.md)
- [How an AI Agent Investigates a Duplicate Invoice](./ai-agent-duplicate-invoice-investigation.md) (a separate downstream investigation problem)

## Further reading

These vendor documentation examples illustrate capabilities and limitations, not a recommendation or comparative benchmark.

- [Google Cloud: Enterprise Document OCR](https://docs.cloud.google.com/document-ai/docs/enterprise-document-ocr), including native PDF parsing.
- [Microsoft: Document processing model overview](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/model-overview), including layout and field extraction.
- [AWS: Analysing documents](https://docs.aws.amazon.com/textract/latest/dg/how-it-works-analyzing.html), including document structure and extraction queries.
- [OpenAI: Images and vision](https://developers.openai.com/api/docs/guides/images-vision), including visual interpretation limitations.

*Part of The Agentic Transition, an independent, vendor-neutral exploration of enterprise automation. All cases, document evidence and amounts are fictional. The architecture, examples and expected outcomes are teaching designs; no OCR, model, enterprise integration or live extraction benchmark was executed for this article.*

[Back to the repository](./README.md)
