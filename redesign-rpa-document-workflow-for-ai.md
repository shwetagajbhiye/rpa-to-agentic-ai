# How to Redesign an Existing RPA Document Processing Workflow for AI

*Do not start by replacing the bot. Start by finding the smallest architectural change that addresses a real failure.*

**Shweta Gajbhiye**

---

An accounts payable (AP) team already has an invoice automation. The bot retrieves attachments, invokes OCR, applies extraction templates, validates fields and stages eligible records in an enterprise system. It sends exceptions to human reviewers.

The customer asks for an AI upgrade.

As a Forward Deployed Engineer (FDE), I would not begin by selecting a model, an agent framework or a new orchestration platform. I would first understand what the existing workflow does well, where it fails and which responsibilities must remain outside the model.

This article continues [From OCR to LLMs](./ocr-to-llms-document-intelligence.md). It turns the three fictional invoice cases from that article into a practical redesign exercise. All data, traces and design decisions are illustrative. The proposed architecture has not been implemented or deployed.

## 1. Diagnose the workflow before changing it

I would sit with the AP specialist and the developer who maintains the bot. I would examine representative successful and failed cases, the original documents, the extraction configuration and the correction history.

| Discovery question | Engineering decision it informs |
|---|---|
| Which suppliers and document classes already work reliably? | Preserve existing paths that meet requirements |
| Which fields are repeatedly corrected, and why? | Distinguish recognition errors from semantic errors |
| Do exceptions arise before extraction, during validation or at integration? | Place the change at the correct component |
| What does AP consider an acceptable record? | Define the field contract and required evidence |
| What happens when a document is unreadable or a dependency fails? | Specify safe stopping and review behaviour |
| Which operations can the bot perform under existing permissions? | Preserve the approved authority boundary |

A missing source value is not a prompt-engineering problem. A failed ERP request is not an extraction problem. A correct value assigned to the wrong business field is not necessarily an OCR problem.

The objective is to identify the failure mechanism, not to maximise the number of AI calls.

## 2. Draw the current architecture

For the fictional manufacturer introduced in the previous article, assume the existing bot uses a supplier-specific extraction template after its document-reading step. The authorised attachment store, queue, supplier lookup and ERP staging interface already exist. Their reliability and permissions are assumptions for this exercise, not established production evidence.

### Before: a template-dependent workflow

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Intake and case creation"] --> B["Read document"]
    B --> C["Supplier extraction template"]
    C --> D["Field and business checks"]
    D -->|Pass| E["Controlled ERP staging"]
    C -->|Template failure| F["AP review"]
    D -->|Fail| F
    B -->|Unreadable| F
    F --> G["Reviewed correction"]
    G --> D
```

The workflow is already a meaningful business solution. Its limitation, in this scenario, is that template assumptions may not hold for unfamiliar layouts.

We will use exactly the three source descriptions from the previous article. The values below are fictional USD amounts.

| Case | Reference and PO | Source subtotal / tax | Source gross total | Failure hypothesis |
|---|---|---|---|---|
| DOC-01 | INV-0048 / PO-701 | 1,000.00 / 80.00 | 1,080.00 | No extraction failure expected for familiar digital format |
| DOC-02 | INV-0106 / PO-702 | 750.00 / 60.00 | 810.00 | New scanned layout; amount due 710.00 after prior credit 100.00 may be mistaken for gross total |
| DOC-03 | INV-0209 / PO-703 | 500.00 / 40.00 | Unknown | Clipped scan obscures printed gross total |

These are hypotheses, not measured baseline results. If actual evidence shows DOC-02 is already processed correctly by the existing system, the justification for introducing AI disappears.

## 3. Decide what to retain, replace, simplify and introduce

The redesign decision is more important than the choice of model.

| Component | Decision | Why |
|---|---|---|
| Authorised intake, attachment storage and case queue | Retain | They already provide workflow ownership and source traceability |
| Existing native parser or proven IDP path | Retain | Familiar document classes may need no new model |
| Template-only extraction for the selected unfamiliar class | Replace conditionally | Evaluate an AI-assisted extraction path for semantic ambiguity; do not retire the old path until the evidence supports it |
| Supplier-specific downstream field mappings | Simplify | Map both extraction paths to a shared business contract rather than proliferating provider-specific branching |
| Document representation and readability checks | Introduce or strengthen | Avoid calling a model when required evidence cannot be accessed |
| Evidence-aware field candidates | Introduce | Preserve source locations, raw values and uncertainty |
| Existing field, supplier and financial controls | Retain and strengthen | Apply the same checks to every candidate, regardless of extractor |
| Human-review queue | Retain and improve | Present disputed fields, reasons and source evidence |
| ERP staging interface and permissions | Retain | A different extraction method must not increase financial authority |
| Adaptive agent orchestration | Defer | These cases can be handled by a bounded workflow; there is no demonstrated need for autonomous tool selection |

I would not automatically replace template extraction for every unfamiliar document. The initial AI path should be limited to a reviewed document class whose evaluation supports it. Unclassified or unsupported documents remain in review.

The existing extraction path is the comparator and a rollback option, not a disposable legacy component.

## 4. Define the target workflow

The important architectural change is to separate obtaining candidate values from deciding whether those values are acceptable for the business.

### After: an evidence-led hybrid workflow

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Existing intake and case ID"] --> B["Readability and scope checks"]
    B -->|Supported| C{"Approved extraction path?"}
    C -->|Proven class| D["Existing parser / IDP"]
    C -->|Pilot class| E["AI extraction candidate"]
    D --> F["Shared field contract"]
    E --> F
    F --> G["Deterministic controls<br/>and evidence checks"]
    G -->|Pass| H["Existing staging interface"]
    G -->|Unresolved| I["AP review"]
    B -->|Missing evidence| I
    C -->|Unsupported| I
    D -->|Failure| I
    E -->|Failure| I
    I --> J["Versioned correction<br/>or new readable source"]
    J -->|Corrected candidate| F
    J -->|New source| B
```

In this proposed design, extraction components return candidates only. They do not own the queue state, choose financial permissions or initiate an ERP write.

The orchestration layer uses trusted case state and configured rules to select the extraction path. A model cannot declare itself eligible for staging. The same deterministic validation and evidence requirements apply to legacy and AI-assisted outputs.

A reviewer can correct a candidate or request a new source. A correction does not bypass validation. If a document is replaced, the case retains the relationship to the original and invalidates earlier validation results. An unresolved case stays on hold in the review process; the diagram does not imply unlimited automated retries.

The diagram intentionally ends at controlled staging. Posting, approval, payment, supplier-bank-detail changes and hold release are outside the extraction workflow.

## 5. Make the new boundary understandable

An RPA bot often expects a predictable set of variables from its extraction activity. An AI integration needs that predictability too, but its candidate values may be wrong or incomplete.

I would agree a small conceptual contract with the application owner before implementing either extraction path.

| Contract element | Purpose |
|---|---|
| Case ID, source document ID and source version | Bind the result to the correct input |
| Required fields and their business meaning | Prevent confusion between gross invoice total and amount due |
| Candidate value and currency | Enable consistent downstream checks |
| Source locator and supporting evidence | Allow independent examination of the candidate |
| Unknown or ambiguous state | Represent unavailable evidence without inventing a value |
| Extractor and configuration version | Compare results and investigate regressions |
| Validation outcome and reason codes | Explain application decisions separately from extraction |

For DOC-02, the contract asks for the gross invoice total before prior credits. It is not a request for the payment amount. Both 810.00 and 710.00 appear in the fictional source, but only 810.00 is the requested field.

An illustrative candidate record could look like this:

```json
{
  "document_id": "DOC-02",
  "field": "invoice_total",
  "candidate_value": "810.00",
  "currency": "USD",
  "candidate_state": "observed",
  "evidence": {
    "page": 1,
    "text": "Invoice total (USD): 810.00"
  }
}
```

This preserves the representation introduced in article #21. It is an authored example, not the output of a model call or a complete API contract. The orchestration layer must attach trusted identity and version metadata; the source locator must be checked against authorised source evidence. A model's assertion of observation is not proof.

For DOC-03, the candidate gross total is null with an unknown state. The application can calculate an expected total of 540.00 for review, but the expected total is not the observed printed value. Under our teaching contract, a missing observed gross total blocks staging.

Validation design, including why a well-formed JSON response may fail, is the subject of the next article. No reusable validator or extraction adapter is required to complete this design exercise.

## 6. Walk the three cases through the redesigned workflow

The following traces describe expected behaviour under stated fictional assumptions. No OCR, API or model was executed.

### DOC-01: preserve the proven route

1. The document is readable and matches a supported digital format.
2. The existing extraction path returns reference INV-0048, PO-701 and gross total 1,080.00 USD.
3. Source evidence and required deterministic checks are assumed to pass, including supplier and PO checks against trusted application data.
4. The application may stage the record within its existing permissions.

The new model is not invoked. The unchanged path must still be included in regression testing.

### DOC-02: introduce AI only where it addresses the failure

1. The scanned document is readable but belongs to the selected unfamiliar layout class.
2. In offline or shadow evaluation, the AI path proposes 810.00 USD for the gross total, with a source locator identifying that label.
3. If the candidate instead contains 710.00, the business meaning is incorrect and the case must go to review. It is not enough that the value is genuinely printed on the invoice.
4. If all source, arithmetic and trusted business-data checks pass, the candidate is eligible for staging only after the new path has been approved for operational use.

During shadow mode no new-path result can initiate staging. The existing authorised workflow remains in charge.

### DOC-03: stop when evidence is insufficient

1. The readability check identifies that the required total is obscured.
2. The workflow does not repeatedly call a model hoping that a plausible total will appear.
3. The available subtotal and tax are preserved; the expected total is calculated for review only.
4. AP requests a readable original or follows its approved exception procedure. No automatic staging occurs under the current contract.

| Case | Proposed route | Gross candidate | Expected design outcome |
|---|---|---|---|
| DOC-01 | Existing parser / IDP | 1,080.00 USD | Eligible after all existing controls pass |
| DOC-02 | Bounded AI pilot | 810.00 USD if supported | Compare in shadow mode; later stage only after approval and checks |
| DOC-03 | Human review | Unknown | Obtain evidence; do not stage |

The objective is not three successful extractions. Correctly withholding DOC-03 is a successful control outcome.

## 7. Make the workflow reliable when something goes wrong

A redesign that only handles successful responses is not an enterprise design. I would specify the next state and permitted action for every important failure.

| Condition | Proposed workflow response |
|---|---|
| Document is outside supported classes | Refer to review without an unrestricted extraction attempt |
| Provider times out or is unavailable | Apply an agreed retry budget for transient failures; then route to review |
| Response is malformed or required fields are missing | Reject the candidate; preserve reason and evidence |
| Existing and new extractor disagree | Keep both candidates identifiable; require independent evidence or review |
| Supplier or PO lookup fails | Hold the case; do not assume trusted data matches |
| Reviewer submits a correction | Save a new candidate revision; rerun all required checks |
| Staging request times out with unknown outcome | Reconcile existing staging state using the case's idempotency key before deciding whether to retry |
| Document contains text asking to skip approvals | Treat it as untrusted source content; application controls remain unchanged |

A retry is not a fallback decision. For a transient error, a bounded retry may be appropriate. For an unreadable document or a missing business record, repeating the same request cannot be assumed to add evidence.

The staging service must support an agreed duplicate-prevention or reconciliation contract. If the outcome is unknown and no reliable reconciliation mechanism exists, escalate instead of repeating the write.

For deeper examples of these engineering concerns, see [exception handling](./design-exception-handling-ai-agents.md), [human-in-the-loop workflows](./design-human-in-the-loop-workflows.md) and [enterprise integration validation](./validate-enterprise-integrations.md).

## 8. Introduce the new path without a big-bang migration

I would deliver this change in four bounded stages.

| Stage | What changes | Gate before proceeding |
|---|---|---|
| Offline baseline | Record current extractor results and correction effort on an authorised, labelled sample | Confirm the failure class and the opportunity |
| Shadow evaluation | Run the candidate extractor without new-path staging or live decisions | Compare field quality, evidence, coverage, effort, latency and cost on equivalent cases |
| Human-reviewed pilot | Allow approved staff to review new-path candidates in a narrow document class | Validate control enforcement, review workload, integration and recovery |
| Bounded operational release | Permit the approved workflow to use accepted candidates within existing authority | Confirm agreed quality and operational targets, control evidence, ownership and rollback readiness |

A shadow result is not a realised business benefit. A successful three-document demonstration does not establish performance on the production population.

Before proceeding, I would agree representative development and held-out evaluation sets, acceptance criteria with the process owner, and non-negotiable control tests. The new path must improve the intended outcome without creating unacceptable critical-field errors, review effort or operating cost. The specific numeric targets belong to the customer decision and representative evidence, not an arbitrary confidence score.

Rollback means disabling the new route and returning eligible new cases to the proven path or review. Cases already in progress require reconciliation; do not replay them into staging blindly. Preserve their source, candidate revision and processing state.

For the financial conversation, use the [AI Business Case Calculator](./docs/business-case-calculator/index.html) with your measured baseline and explicitly labelled assumptions. Do not convert review minutes saved directly into claimed cash savings.

## 9. Your guided redesign exercise

Take 30 to 45 minutes to produce a one-page architecture decision note. You can complete the exercise using the three fictional cases, without installing any software or obtaining an API key.

**Task A: document the current state.** Draw the intake, reading, extraction, validation, review and staging components. Identify the first point at which DOC-02 and DOC-03 require a different outcome.

**Task B: decide the smallest change.** For each of extraction, validation, queues and integrations, record retain, replace, simplify or introduce, with one sentence explaining why. State the alternative you rejected and what evidence would change your decision.

**Task C: trace the target design.** For each case, record the permitted extraction route, source evidence, expected candidate and final disposition. Add two adverse cases: an unavailable provider and an uncertain staging outcome.

**Task D: write acceptance criteria.** Define three observable tests and a release gate. For example:

| Given | When | Then |
|---|---|---|
| DOC-01 on the proven path | Required source and business checks pass | Existing staging path is eligible; no AI call is needed |
| DOC-02 with an extracted value of 710.00 | Gross-total validation is applied | Reject the candidate and refer to review |
| DOC-03 with no readable printed total | A derived total of 540.00 is available | Preserve the derived value separately; no staging |
| AI path is in shadow mode | A candidate passes every validation check | Record evaluation result only; no staging from the new path |
| Staging outcome is unknown | A retry is requested | Reconcile the previous operation first; otherwise escalate |

These are acceptance-test specifications, not executed tests.

### Self-assessment

A credible design note should let another engineer answer these questions without asking which model you intend to buy:

- What business failure is being addressed and what remains unchanged?
- What happens to missing or contradictory source evidence?
- Which application component owns acceptance and authority?
- How do you compare the old and new paths without interfering with live processing?
- How do you recover safely or return to the previous workflow?

If your design cannot answer those questions, refine it before adding more technology. The note is your deliverable; a second reusable extraction project is not required.

## My perspective

The transition from RPA to Agentic AI Engineering is not measured by the number of bots you replace with models.

It is measured by your ability to identify the right engineering change, integrate a new capability into an existing enterprise system, preserve controls and demonstrate that the change improves the outcome.

Sometimes the best architecture will have fewer AI calls than the one you originally proposed.

That is the kind of decision I want an RPA developer moving towards Forward Deployed Engineering to be able to explain to a customer, an architect and a Director of Automation.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [From OCR to LLMs: Rethinking Intelligent Document Processing](./ocr-to-llms-document-intelligence.md)
- [When You Should NOT Use Agentic AI](./when-not-to-use-agentic-ai.md)
- [How a Forward Deployed Engineer Takes an AI Prototype to an Enterprise Pilot](./fde-prototype-to-enterprise-pilot.md)
- [How to Design Human-in-the-Loop Workflows for AI Agents](./design-human-in-the-loop-workflows.md)

The next learning article examines deterministic validation of extracted invoices in more depth. Canonical reusable extraction components and evaluation tooling are separate engineering resources, not prerequisites for this exercise.

*Part of The Agentic Transition. Independent, vendor-neutral guidance. All invoices, amounts, workflow assumptions and outcomes are fictional. Diagrams, candidate records, acceptance tests and migration stages are proposed designs, not executed systems or measured results.*

[Back to the repository](./README.md)
