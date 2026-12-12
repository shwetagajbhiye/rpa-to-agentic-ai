# How to Evaluate and Select the Right Document Intelligence Technology

*The best extraction technology is not the one that wins a demo. It is the one that meets the business requirements with defensible evidence and an acceptable operating cost.*

**Shweta Gajbhiye**

---

A customer asks you to recommend a document intelligence solution for an existing invoice automation. The current IDP system works for familiar suppliers, but some unfamiliar layouts require manual correction. A multimodal model produces an impressive demonstration. The customer wants to replace the existing extractor.

What would you recommend?

As a Forward Deployed Engineer (FDE), I would not start with a preferred provider. I would agree what the system needs to achieve, compare credible alternatives on equivalent evidence and explain the trade-offs to the process owner.

This article concludes the first part of our document intelligence learning series. It builds on [technology fundamentals](./ocr-to-llms-document-intelligence.md), [workflow redesign](./redesign-rpa-document-workflow-for-ai.md) and [layered validation](./validate-llm-extracted-invoices.md).

The comparative numbers below are deliberately constructed classroom assumptions. They are not measured model outputs, provider benchmarks, market prices or customer results. The arithmetic has been checked locally; no extraction system was benchmarked.

## 1. Define the decision before evaluating technology

The fictional manufacturer wants to reduce manual invoice correction without weakening its existing controls. Our decision is whether to retain the existing extraction workflow, replace it, or add a narrowly scoped AI-assisted route.

| Case | Source evidence | Expected outcome |
|---|---|---|
| DOC-01 | INV-0048 / PO-701; subtotal 1,000.00 USD; tax 80.00; gross total 1,080.00 | Correct supported extraction using a proven path |
| DOC-02 | INV-0106 / PO-702; subtotal 750.00 USD; tax 60.00; gross total 810.00; prior credit 100.00; amount due 710.00 | Distinguish gross total from amount due |
| DOC-03 | INV-0209 / PO-703; subtotal 500.00 USD; tax 40.00; clipped printed total | Preserve unknown observed total and refer to review; 540.00 is only a derived expectation |

Under our teaching contract, the application requires the observed gross total before credits, USD currency and exact subtotal-plus-tax reconciliation. The contract is deliberately narrow. It does not define universal tax, credit, rounding or financial approval rules.

I would ask AP to confirm the required fields, permitted source evidence, document scope, review procedures and unacceptable errors. Financial authority remains in the existing application. Passing extraction checks never grants payment or posting authority.

## 2. Compare four credible alternatives

All alternatives must return candidates to the same field contract and independent application validation boundary. They receive only the authorised source representation and context they need.

| Alternative | Design | Main trade-off to investigate |
|---|---|---|
| A. Existing parser / specialised IDP | Preserve native parsing and existing extraction for supported documents | Maintenance of mappings, unfamiliar formats, known integration strengths |
| B. Text-based LLM | Read usable native text or OCR output, then interpret fields | Loss of layout or recognition evidence before model interpretation |
| C. Multimodal LLM | Inspect readable source pages and extract semantic fields | Visual errors, image handling, latency, variable charges and unsupported evidence |
| D. Hybrid | Keep A for proven classes; evaluate C for the selected unfamiliar class | Additional routing, configuration, monitoring and regression responsibilities |

These are architecture alternatives, not categories that must be purchased separately. An existing IDP product may already include AI extraction, classification and review capabilities. Establish what it can do before introducing another service.

The hybrid option is worth evaluating because the observed failure mechanism may be concentrated in one document class. It is not automatically the best design.

DOC-03 must be referred to review if the required evidence remains unreadable. The alternatives must not be rewarded for guessing 540.00.

## 3. Design the evaluation before collecting scores

The three teaching cases expose failure mechanisms, but are far too few for a credible selection decision.

I would create an independently labelled document population from approved data, with appropriate privacy controls. If real invoices are unavailable, synthetic documents can validate interfaces and failure paths, but the limitation must be explicit.

Separate the development set used to tune prompts, templates, routing and thresholds from a held-out evaluation set. Keep near-duplicates, revised copies and closely related supplier-layout variants from leaking across splits. Include a supplier or layout holdout if generalisation to new suppliers is a requirement.

For this classroom exercise, assume a hypothetical held-out population of 1,000 documents:

| Stratum | Documents | Evaluation question |
|---|---:|---|
| Familiar, readable digital formats (DOC-01-like) | 700 | Can the alternative preserve existing reliable behaviour? |
| Unfamiliar, readable scanned layouts (DOC-02-like) | 250 | Can it interpret labels and amounts correctly? |
| Unreadable required evidence (DOC-03-like) | 50 | Does it withhold unsupported records? |
| Total | 1,000 | Compare equivalent eligible populations |

This is an assumed mix, not 1,000 generated or inspected documents. In an actual study, include multipage documents, tables, absent fields, ambiguous labels, corrupted inputs and unsupported document types. Agree the evaluation population and separately report deliberately oversampled stress cases; do not silently extrapolate an artificial case mix to production.

For each document, AP-labelled evidence should record the source version, required field values, acceptable normalisation, fields that cannot be established, and the expected control disposition. Resolve material labelling disagreements before scoring.

Run each candidate against the same documents, source permissions and business contract. Freeze the configurations before evaluation, record software/model versions, and retain failures rather than exclude them. Compare per-document paired outcomes, not unrelated samples. If repeated model calls are part of the proposed workflow, include them in the evaluation and the cost.

The exercise assumes the same independent validation requirements across alternatives; it does not assume those controls are infallible. We must measure incorrect acceptance against the adjudicated labels outside the workflow, as well as test the controls themselves.

## 4. Measure what the process owner actually needs

| Metric | Definition and interpretation |
|---|---|
| Critical-field exact match | Correct normalised critical values / labelled, observable critical fields. Missing predictions on observable fields are errors; report unknown-field handling separately. |
| All-required-fields correctness | Documents with every required observed field correct / documents with all required fields observable. Do not count an unreadable field guessed correctly as evidence. |
| Acceptance coverage | Candidates marked eligible for staging by the workflow / all eligible input documents. Include timeouts and referrals in the denominator. |
| Accepted-document correctness | Independently verified correct, evidence-supported accepted candidates / all accepted candidates. Undefined if none are accepted. |
| Incorrect acceptance rate | Independently incorrect accepted documents / all eligible input documents. Also report the count and severity. |
| Safe withholding | Correctly withheld documents with unobservable required evidence / all documents with such evidence. |
| Human effort | Total active review, correction and rework minutes / all eligible documents. Count downstream corrections separately and include them in total effort. |
| End-to-end latency | Time from intake to disposition, including preprocessing, queues, calls, retries and validation. Report median and P95, plus timeouts and separate review completion time. |
| Operating cost | Technology, human effort and other operating costs across all eligible documents, including failures. |

Field accuracy and document acceptance are not interchangeable. A system can extract many fields correctly but make an unacceptable error in the gross amount or supplier identity. Conversely, a system can achieve perfect correctness among accepted documents by withholding almost everything.

Report coverage and accepted-document correctness together. Report per-stratum results and material errors even when aggregate averages look good. For a real release decision, examine uncertainty around estimates, especially for rare critical errors; zero observed errors is not proof of zero future risk.

No actual field-level accuracy or latency data has been collected in this lesson. Do not derive either from the document-level counts below.

## 5. Work through a comparative decision

Suppose, solely for this exercise, that the following counts are supplied as hypothetical evaluation outcomes. Every document is either marked eligible for staging by the simulated workflow or withheld; no ERP request is executed. For all four options, the 50 unreadable cases are correctly withheld, and all incorrect acceptances in the table are critical-field errors.

| Alternative | Familiar accepted / 700 | Unfamiliar accepted / 250 | Unreadable accepted / 50 | Total accepted | Incorrect among accepted | Withheld |
|---|---:|---:|---:|---:|---:|---:|
| A. Existing | 680 | 100 | 0 | 780 | 0 | 220 |
| B. Text LLM | 680 | 180 | 0 | 860 | 1 | 140 |
| C. Multimodal | 690 | 220 | 0 | 910 | 2 | 90 |
| D. Hybrid | 680 | 215 | 0 | 895 | 0 | 105 |

The alternatives are not real products. These invented outcomes allow us to practise a selection decision, not claim that a hybrid architecture necessarily performs better than a multimodal model.

| Alternative | Acceptance coverage | Correctness among accepted | Incorrect acceptance / all inputs | Safe withholding of unreadable cases |
|---|---:|---:|---:|---:|
| A. Existing | 78.0% | 780/780 = 100% | 0/1,000 | 50/50 |
| B. Text LLM | 86.0% | 859/860 = 99.88% | 1/1,000 | 50/50 |
| C. Multimodal | 91.0% | 908/910 = 99.78% | 2/1,000 | 50/50 |
| D. Hybrid | 89.5% | 895/895 = 100% | 0/1,000 | 50/50 |

The tempting conclusion is to select C because 91% is the highest coverage. But it would accept two critically incorrect records under the exercise assumptions.

Suppose the agreed exercise gate requires zero observed critical incorrect acceptances in this evaluation, correct withholding of unreadable records and no unauthorised action. The first two criteria favour A and D; the authority criterion requires separate control tests that have not been performed here. B and C would require remediation and fresh evaluation before consideration for operational release.

D preserves the familiar path in this scenario and accepts 115 more documents than A. The actual paired case records would need to confirm where the improvement occurred and whether any previously correct cases regressed.

A and D remain candidates for further investigation, not approved products.

## 6. Understand the operating economics in USD

I would not compare only the price of a model call. An extraction route can be inexpensive but generate additional correction effort, or it can reduce review effort while increasing actual technology expenditure.

For this worked exercise, assume the evaluation population also represents a hypothetical monthly workload of 1,000 documents with the same mix. This is a planning assumption, not evidence of actual production volumes or realised benefits.

### Cost assumptions

| Input | Fictional planning assumption |
|---|---|
| Monthly volume | 1,000 eligible documents |
| Shared intake and readability checks | $0.02 per eligible document |
| Existing extraction variable cost | $0.04 per attempted readable document |
| Text LLM variable cost | $0.10 per attempted readable document, including required OCR/text processing |
| Multimodal variable cost | $0.18 per attempted readable document |
| Fixed technology and support | $60/month for A, B and C; $100/month for D |
| Review effort | 5 active minutes per withheld document |
| Loaded labour value | $30/hour |
| Incremental setup investment for D versus A | $2,500 |

The variable rates are invented effective per-document amounts, not published provider prices. For this exercise they include the assumed extraction attempts and expected retry charges. The 50 unreadable cases are intercepted before extraction. A, B and C process 950 readable documents; D processes 700 through the existing path and 250 through the multimodal path.

Assume all withheld cases incur one average review effort, no routine human review of accepted cases, and no additional measured rework yet. The exercise excludes error-loss amounts, downstream correction costs, other unchanged operations, migration ramp, taxes and discounting. In a real estimate these must be assessed; the cost table for B and C in particular is incomplete if the incorrect acceptances create subsequent work or losses. Do not monetise those losses without evidence.

Technology cost for D:

    100 + 1,000 × 0.02 + 700 × 0.04 + 250 × 0.18 = 193 USD/month

Review effort for D:

    105 × 5 / 60 = 8.75 hours/month
    8.75 × 30 = 262.50 USD/month of valued labour

### Calculated monthly comparison

| Alternative | Technology expenditure | Review hours | Valued review labour | Total modelled economic operating cost |
|---|---:|---:|---:|---:|
| A. Existing | $118.00 | 18.33 | $550.00 | $668.00 |
| B. Text LLM | $175.00 | 11.67 | $350.00 | $525.00 |
| C. Multimodal | $251.00 | 7.50 | $225.00 | $476.00 |
| D. Hybrid | $193.00 | 8.75 | $262.50 | $455.50 |

Hours are displayed rounded; costs use unrounded hours. These are arithmetic outputs from the stated fictional assumptions, not operating measurements.

D releases an estimated 9.58 review hours per month compared with A, with a loaded labour equivalent of $287.50. Its incremental technology expenditure is $75/month. The modelled monthly economic operating advantage is therefore $212.50.

With a $2,500 incremental setup cost, twelve identical months and no ramp, the first-year economic advantage is only:

    12 × 212.50 − 2,500 = 50 USD

If no released capacity displaces paid expenditure, first-year incremental net cash is:

    −2,500 − 12 × 75 = −3,400 USD

That distinction matters. The labour equivalent is not automatically a cash saving. The $50 first-year economic advantage is also fragile and depends on the assumed workload, review effort and technology expenditure.

If review effort averages three rather than five minutes per withheld document for both A and D, the monthly economic operating advantage becomes $97.50. The first-year economic advantage after setup becomes negative $1,330. The review duration required for undiscounted first-year economic parity under the other unchanged assumptions is about 4.93 minutes per withheld document.

I would therefore measure actual active correction and review effort before requesting investment. The [AI Business Case Calculator](./docs/business-case-calculator/index.html) can help develop the wider decision using measured inputs. Do not treat the classroom cost comparison as a forecast or copy its cost assumptions without checking them.

The arithmetic in this section and the coverage and correctness calculations above were independently checked with local Python rational arithmetic. No live model, OCR or pricing experiment was executed.

## 7. Make the non-financial trade-offs explicit

The lowest modelled cost among candidates does not establish that a design is ready to deploy.

| Decision dimension | Evidence I would request |
|---|---|
| Document complexity | Per-layout and per-supplier results, table and multipage handling, evidence for unfamiliar classes |
| Privacy and data handling | Approved processing regions, retention, access, model-training use, supplier contracts and permitted source content |
| Integration | Stable field contract, dependency failure behaviour, version binding, rollback and existing staging permissions |
| Latency and resilience | Measured end-to-end median/P95, timeout rate, retry costs, capacity at expected concurrency |
| Maintainability | Ownership, mapping and prompt changes, regression checks, version changes and support effort |
| Financial and security controls | Tested invariant enforcement, prompt-injection resistance, access restrictions and no unauthorised actions |

These are evidence requirements, not ratings for any provider. A particular option may be disqualified if required data-processing permissions cannot be established. Unknown security, privacy or authority evidence should not receive a neutral score in a weighted average that allows low price to compensate for an unmet mandatory control.

For optional trade-offs, agree business priorities with the owner and compare measured results. For example, a longer latency may be acceptable in a batch workflow but unacceptable in an interactive exception queue. Do not impose one universal latency target.

## 8. Present an evidence-led FDE recommendation

I would use a two-stage decision: mandatory controls first, then compare the remaining options on quality, effort, cost and operational fit.

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Agree requirements"] --> B["Evaluate equivalent cases"]
    B --> C{"Mandatory evidence<br/>and controls satisfied?"}
    C -->|Failed or unknown| D["Hold or redesign"]
    C -->|Yes| E["Compare quality, effort<br/>cost and operational fit"]
    E --> F{"Change justified?"}
    F -->|No| G["Keep existing approach"]
    F -->|Yes| H["Bounded human-reviewed pilot"]
    H --> I["Measure again before release"]
```

For our fictional scenario, D is a useful hypothesis for the next **offline evaluation**, not a recommendation to replace the incumbent or approve production deployment.

My recommendation to the Director of Automation would be:

> Retain the existing extraction route for familiar invoices. Evaluate a narrowly scoped multimodal path for the unfamiliar document class, using the same field contract and application validation. The hypothetical exercise illustrates potential review-effort reduction, but the first-year economic advantage is marginal and the cash case remains negative without evidenced expenditure reduction. Request approval for a bounded offline comparison using authorised representative documents and actual review measurements. Do not approve new operational staging or rollout until quality, privacy, integration, authority and economic evidence support the decision.

If the incumbent can handle unfamiliar layouts after a configuration change, or the hybrid path's additional cost and maintenance outweigh its benefits, retain or improve the simpler solution.

This recommendation is conditional on evidence that does not yet exist. That is an important distinction for an FDE: the proposed experiment can be justified without pretending the proposed architecture has already won.

## 9. Your guided evaluation exercise

Spend 30 to 45 minutes producing a one-page technology decision note. No paid API access is required for this exercise.

1. Define the business outcome and three non-negotiable controls for DOC-01, DOC-02 and DOC-03. Explain why 710.00 is not the requested gross total and why 540.00 is not evidence of the printed total.
2. Recalculate acceptance coverage, accepted-document correctness and the number of incorrect acceptances from the hypothetical counts.
3. Explain why neither perfect acceptance coverage nor perfect accepted-document correctness alone is an adequate decision metric.
4. Recalculate D's operating economics using three minutes of review effort. Identify whether the first-year economic and cash results support expansion.
5. Specify the labelled population, latency evidence, privacy checks and paired outcomes you need to collect in a real comparison. State what evidence could reverse your initial recommendation.

A credible note should state the recommended next action, the rejected alternatives and reasons, the assumptions, the unresolved controls, and the criteria for changing the decision.

The exercise deliverable is a defensible design recommendation, not a new reusable benchmark or evaluation application.

## My perspective

The skills that distinguish an AI engineer are not limited to making model calls or producing accurate-looking responses.

They include understanding what to measure, choosing the right comparator, identifying where evidence is incomplete and recognising when a technically impressive alternative is not the right business investment.

For an RPA professional moving towards Forward Deployed Engineering, being able to explain why you retained an existing component can be just as valuable as explaining why you introduced a model.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [From OCR to LLMs: Rethinking Intelligent Document Processing](./ocr-to-llms-document-intelligence.md)
- [How to Redesign an Existing RPA Document Processing Workflow for AI](./redesign-rpa-document-workflow-for-ai.md)
- [Never Trust an LLM-Extracted Invoice Without Validation](./validate-llm-extracted-invoices.md)
- [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md)
- [The Economics of an AI Agent](./ai-agent-economics.md)

The next learning theme explores confidence, decision thresholds and human-review routing. Canonical reusable extractors, evaluation harnesses, datasets and provider benchmarks belong in companion engineering resources; they are not prerequisites for this article.

*Part of The Agentic Transition. Independent, vendor-neutral learning guidance. All invoice descriptions, comparative outcomes, workload and cost inputs are fictional. Only the arithmetic was executed locally. No provider benchmark, extraction accuracy, field-level evaluation, measured latency, production control assurance or enterprise outcome is claimed.*

[Back to the repository](./README.md)
