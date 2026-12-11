# Benefits Realisation Workbench | v0.1 review

> **Optional advanced reference.** The [developer calculator](../../docs/business-case-calculator/index.html) now includes pilot tracking and an executive report. This more detailed journal prototype remains available for technical reference; no separate benefits Excel workbook is planned.

The Agentic Transition, Shweta Gajbhiye.

This is a standalone, browser-based companion to the [AI Business Case Studio](../business-case-studio/README.md). It uses USD throughout. It is a review prototype, not an audited enterprise financial or approval system.

## Start here

- [Workbench HTML](../../docs/benefits-tracker/index.html): download the raw HTML file, save it locally and open it in a modern browser. Both calculation engines and the interface are embedded; no backend or API key is needed.
- [Studio draft sample](./studio-draft-example.json): exact synthetic forecast compatible with the import.
- [Worked journal](./benefits-journal-example.json): fictional approved forecast, observations, adjustments, verification references and action records.
- [Verification script](../../docs/benefits-tracker/verify.cjs): deterministic and simulated interface checks.

The initial example is fictional. Clear the portfolio, import a complete Studio v3 USD draft, or import the saved example journal. To create a real project, use approved local data, review the full forecast and obtain the actual authorization outside the tool before recording the approval reference. Select source mode explicitly; it is a user declaration.

## Forecast handoff and original commitment

The Workbench recalculates the selected architecture from the embedded Studio engine (blob a8080bdab7beeda030ee527e1c72374a38da9222) and compares every monthly field and setup amount to the incoming forecast. Comparisons use a relative tolerance of 1e-8 (with a minimum absolute tolerance of 1e-8 in raw units) for floating-point reconciliation. Mismatched, non-USD or older schema exports are rejected. This verifies consistency, not the accuracy of the underlying assumptions or origin of the file.

A draft cannot receive reporting records until the user records an owner, external approval reference and date. Thereafter, the original forecast remains fixed in normal interface operations. Reforecasts have separate records and may be entered only before the first observation for that period in the journal. This enforces entry order, not external dates or real approval timing. A new baseline requires a separately identified project/version; it is not silently overwritten.

## Measurement contract

| Measure | Original forecast | Observed | Attributed |
|---|---|---|---|
| Capacity (hours) | Studio monthly released capacity | (actual eligible cases × original baseline minutes − actual total active minutes) / 60 | Use approved adjusted comparator minutes in place of the original baseline |
| Correctness (percentage points) | Forecast correct cases / forecast eligible × 100 − original baseline correct rate | Actual correct / actual eligible × 100 − original baseline correct rate | Subtract approved adjusted comparator correctness instead |
| Net incremental cash (USD) | Studio cash benefits − expenses; setup in month zero | Enter observed gross incremental benefits and expenses | Enter attributable subset of observed gross benefits and expenses |

Counts are nonnegative integers; assisted and correct counts cannot exceed eligible counts. Active effort includes review, correction and fallback. Zero volume makes correctness undefined. Capacity and cash may be negative. Gross cash components are nonnegative, with adverse effects represented as expenses. Attributed gross components cannot exceed their corresponding observed components in this prototype. More complex attribution adjustments need separate modelling.

Gross paid labour displacement is a subset of attributed cash benefits. Do not add it again or add valued capacity or expected residual loss to cash. Record net incremental benefits and expenses on a consistent comparator basis, with no double-counting of technology savings or one-time costs. Month zero is setup cash only. Do not repeat setup in operating-period expenses.

To verify a measure, the reviewer accepts the calculated attributable estimate with a designated reviewer and external review reference. Observation, attribution and comparator (capacity/quality) or finance (cash) references are required. The tool does not inspect source evidence, authenticate a reviewer or enforce segregation of duties. Replacing an observation clears all current-period verifications; earlier events remain in the local journal.

## Worked synthetic example

The original commitment comes from the reviewed USD hybrid architecture, including its adoption ramp. Reporting covers month zero and three operating months. All approvals, payroll amounts, dates and evidence references below are invented.

| Period | Original capacity target (h) | Observed vs historical (h) | Attributed and locally verified (h) |
|---|---:|---:|---:|
| 1 | 22.44 | 0 | 0 |
| 2 | 44.89 | 33.33 | 33.33 |
| 3 | 67.33 | 80 | 60 |
| Total | 134.67 | 113.33 | 93.33 |

Period 1 misses its revised target of 18 hours and has a pending quality review. Period 3 uses 1,200 actual eligible cases, 9,600 actual active minutes, an original 12-minute baseline and an adjusted 11-minute comparator. The historical improvement is 80 hours; the attributable improvement is 60 hours, excluding 20 hours associated with the fictional parallel process change.

| Period | Original net cash (USD) | Observed net cash (USD) | Attributed net cash (USD) | Locally verified (USD) |
|---|---:|---:|---:|---:|
| 0 | -6,000.00 | -6,200.00 | -6,200.00 | -6,200.00 |
| 1 | -618.13 | -650.00 | -650.00 | -650.00 |
| 2 | -636.27 | -300.00 | -380.00 | -380.00 |
| 3 | -654.40 | -150.00 | -270.00 | Pending |

The original net cash forecast through month three is -$7,908.80. The verified subset is -$7,230.00 (three of four cash periods); complete verified net cash is **unavailable**, not -$7,230.00. The third-month finance evidence and control status remain open. The revised cash forecast for month three was -$100, illustrating a realistic variance. Quality improvements are not added across months.

## Reporting and portability

Portfolio view displays per-project results with separate source modes and approval state. It uses a relative reporting-month cutoff, not aligned calendar periods. Cross-project totals are deliberately suppressed: neither distinct populations nor nonoverlapping financial claims have been established. Within a project, the dashboard shows original and verified capacity, evidence coverage, original and complete/partial verified cash, period-level quality, control status and action ownership. The capacity exhibit uses a missing marker for absent verification; the operational table shows volumes, adoption, actual effort and comparator assumptions. CSV exports are selected-project reporting views. JSON export preserves the full journal for replay; keep this file for subsequent editing. No automatic persistence or network calls. Do not publish private journals or evidence references.

## Reproduce verification

From the repository root with Node.js 20+:

    node docs/benefits-tracker/verify.cjs

18 deterministic Workbench checks passed in a V8 environment against the committed source. The Studio's actual forecast-export handler was exercised using a simulated DOM and download capture; the resulting JSON was imported into the Workbench, approved locally, and a saved journal was exported and re-imported. CSV report generation, initial rendering markup and test wiring were also checked. No real browser, filesystem download, desktop Excel, accessibility or independent financial validation was performed.

Both the exact Studio and Workbench engine sources are embedded in the standalone HTML. After any engine change, regenerate the embedded scripts and rerun verification. The existing Studio engine was not modified.

## Scope and next release requirements

Current scope is three built-in measures (capacity, final correctness and cash) derived from a complete Studio forecast. User-defined service and commercial benefit definitions, independent blank-project creation, calendar-period alignment, multiple action records per period, multi-user authorization, secure persistence and genuine portfolio-level deduplication are future work. The journal is editable JSON, not signed, append-only storage. Local entry order and references do not constitute an audit trail acceptable to an enterprise auditor.

Future work is limited to justified needs after user feedback. Real browser, accessibility, financial methodology review and release checks remain pending. The separate benefits Excel workbook has been cancelled. No article, licence or public hosting setting is changed by this prototype.
