# How to Build an AI Benefits Realisation Framework

*An AI initiative does not deliver value simply because its business case predicts it. Value must be owned, measured, verified and sustained.*

**Shweta Gajbhiye**

---

An enterprise AI programme can have an approved business case, a technically successful pilot and an application that people use every day, yet still struggle to explain whether its intended benefits have materialised.

I would address that problem by establishing a benefits realisation discipline alongside engineering delivery, not by creating another dashboard after deployment.

In [How to Measure the Business Value of Agentic AI Beyond FTE Savings](./measure-agentic-ai-business-value.md), I described the outcomes worth measuring. In [The Economics of an AI Agent: From Token Costs to Break-even](./ai-agent-economics.md), I modelled the cost of achieving them.

This article addresses the next question: how do we turn an agreed forecast into a benefit that the business can defend?

I continue the fictional distribution company scenario, using its order-investigation assistant to demonstrate a benefit register, measurement contract, reporting cycle, attribution review and financial reconciliation. The accompanying Markdown and CSV resources are designed to be adapted to other enterprise initiatives.

Every reporting period, role, approval, comparison and evidence identifier is synthetic. No actual customer results or financial benefits are claimed.

## 1. Establish accountability before measurement begins

I would distinguish delivery ownership from benefit ownership.

The engineering team may build an application that reduces the time required to investigate orders. It cannot independently establish that the operations team redirected the released capacity to useful work or that payroll expenditure decreased.

| Role | Accountability |
|---|---|
| Business benefit owner | Owns the outcome, target and actions needed to realise the benefit |
| Measurement owner | Defines the extraction, population, denominator and reproducible calculation |
| Engineering owner | Provides reliable telemetry, version information and evidence of system behaviour |
| Operations service owner | Ensures the changed workflow is usable, supported and sustained |
| Finance verifier | Validates attributable expenditure reductions and commercial claims |
| Control owner | Reviews mandatory quality, security and authority boundaries |
| Transformation lead | Maintains the benefit portfolio, reconciles overlapping claims and escalates decisions |

These are proposed responsibilities; organizations can combine roles where appropriate. I would still separate the preparation of a material financial claim from its verification.

In a real engagement, I would record the actual accountable person's name, not simply a team name. The templates use fictional role names as examples.

## 2. Create a versioned benefit definition

A benefit register is not just a list of targets. Each benefit needs a stable identifier and an agreed measurement definition.

For the fictional distribution company, I would use these four benefit records.

| ID | Benefit | Unit | Original monthly target | Accountable owner |
|---|---|---|---:|---|
| B01 | Released planner capacity | Hours | 66.67 | Operations process owner |
| B02 | Correct alert/no-alert dispositions | Percentage points | +3.7 | Operations process owner |
| B03 | Service-window attainment | Percentage points | +15 | Operations service owner |
| B04 | Avoided incremental paid overtime | INR | 15,000, conditional | Operations budget owner |

The first three targets extend the illustrative 1,000-case monthly scenario in the earlier business-value article. The fourth is a conditional forecast based on the assumed displacement of 20 paid overtime hours at INR 750 per hour. It is not a benefit that has already been realised.

For each record, I would also capture the original baseline, evidence source, eligible population, calculation, attribution method, dependencies, verification owner, review frequency and action needed to realise the benefit.

The [benefits register template](./resources/benefits-realisation/benefits-register-template.csv) and [completed fictional register](./resources/benefits-realisation/benefits-register-example.csv) contain these fields.

## 3. Agree a measurement contract rather than change the baseline later

I would use a [baseline and benefit charter](./resources/benefits-realisation/baseline-and-benefit-charter-template.md) for each material outcome.

For example, B01 measures active planner effort per eligible investigation. The baseline is 12 active minutes, and the original target assumes 1,000 eligible cases, 80% adoption and seven active minutes per assisted case.

Before delivery, the owners should agree on how to count an eligible case, distinguish active work from elapsed waiting time, include correction and fallback, reconcile duplicate records and handle incomplete observations.

A benefit definition should also specify what would invalidate the comparison. If a source interface improves or the process changes independently of the AI application, the original baseline may no longer be a suitable estimate of what would have happened without the intervention.

I would retain the original baseline and forecast for accountability, then record a separately justified comparator or definition revision. I would not overwrite the earlier commitment with a more favourable number.

A material definition change needs a new version and a comparability assessment. A change to the comparator alone may be recorded as a versioned evidence adjustment without redefining the metric.

## 4. Separate the stages of benefit evidence

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Agreed baseline and owner"] --> B["Original forecast"]
    B --> C["Approved reforecast"]
    C --> D["Observed result"]
    D --> E["Attribution review"]
    E --> F["Owner or finance verification"]
    F --> G["Realisation action and<br/>sustainment check"]
    E --> H["Evidence gap or rejected claim"]
    H --> D
```

I would distinguish five reporting values.

| Reporting field | Meaning |
|---|---|
| Original forecast | Frozen approved expectation for the reporting period |
| Reforecast | Updated expectation recorded before observing the outcome, with its assumptions and approval retained |
| Observed change | Measured difference against the original baseline or agreed gross benefit mechanism |
| Attributable estimate | Portion reasonably associated with the intervention after examining the comparator and other changes |
| Verified value | Amount accepted by the designated reviewer within the agreed evidence standard |

Verification does not turn a capacity measure into cash. It also does not prove causation beyond the limits of the measurement design.

A benefit may be observed but not yet attributed, attributed but not accepted by the reviewer, or verified at zero. These are different states. Missing evidence must not be represented as zero.

I would keep the evidence status separate from whether the target was achieved. A verified result can fall short of the forecast, and a result that appears to exceed the forecast may still be unverified.

## 5. Work through three reporting periods

The original monthly plan assumes 1,000 cases and 80% adoption. The following three invented periods illustrate changing workload, adoption and a parallel process improvement.

| Input or observation | Period 1 | Period 2 | Period 3 |
|---|---:|---:|---:|
| Eligible cases | 800 | 1,000 | 1,200 |
| Assisted cases | 400 | 800 | 900 |
| Adoption | 50% | 80% | 75% |
| Comparable manual minutes | 12 | 12 | 11 |
| Assisted minutes | 8 | 7 | 7 |
| Observed population mean (minutes) | 10 | 8 | 8 |
| Original historical baseline (minutes) | 12 | 12 | 12 |

Period 2 retains the illustrative operating pattern from article #17. In Period 3, suppose a separate workflow change reduces the comparable manual investigation time from 12 to 11 minutes. A simulated reviewer accepts the revised comparator after examining the evidence.

The reforecast for each period is assumed to have been agreed before observing its outcomes. In this constructed example, the reforecasts happen to match the attributable estimates. That is an illustration of how to record them, not evidence of forecast accuracy.

### B01: capacity realisation

| Reporting field (hours) | Period 1 | Period 2 | Period 3 |
|---|---:|---:|---:|
| Original forecast | 66.67 | 66.67 | 66.67 |
| Reforecast | 26.67 | 66.67 | 60.00 |
| Observed reduction versus historical baseline | 26.67 | 66.67 | 80.00 |
| Attributable estimate | 26.67 | 66.67 | 60.00 |
| Verified in the fictional review | 26.67 | 66.67 | 60.00 |

In Period 3, the original baseline suggests 80 hours released:

```text
1,200 × (12 - 8) / 60 = 80 hours
```

However, the revised comparator suggests 60 hours associated with AI assistance:

```text
1,200 × (11 - 8) / 60 = 60 hours
```

The remaining 20 hours correspond to the fictional parallel workflow improvement under these assumptions. They should not also be credited to the AI initiative.

The revised comparator is not automatically causal evidence. In a real engagement I would check the case mix, concurrent changes, representativeness and uncertainty before accepting the estimate.

Across the three periods, approximately 153.3 hours are verified in the simulated review versus an original plan of approximately 200 hours. Values in the CSV are rounded to two decimals per period, so sums may differ slightly from unrounded calculations.

### B02 and B03: quality and service

| Measure | Period 1 | Period 2 | Period 3 |
|---|---:|---:|---:|
| Correct decisions | 720/800 (provisional) | 932/1,000 | 1,128/1,200 |
| Correct decision rate | 90% | 93.2% | 94% |
| Comparable rate | 89.5% | 89.5% | 91% |
| Verified improvement | Not yet verified | +3.7 pp | +3 pp |
| Investigations within service window | 608/800 | 850/1,000 | 1,032/1,200 |
| Service-window attainment | 76% | 85% | 86% |
| Comparable service rate | 70% | 70% | 74% |
| Verified service improvement | +6 pp | +15 pp | +12 pp |

PP denotes percentage points. In Period 1, quality labels remain provisional, so the tracker records an observed change of +0.5 percentage points without a verified result.

In Period 3, the adjusted comparators reflect the hypothetical parallel workflow and data improvements. The unadjusted changes would have been +4.5 percentage points for quality and +16 percentage points for service. The tracker retains both observed and attributed figures.

I would not add percentage-point changes across months. An aggregate rate requires the underlying counts and appropriate comparable denominators. Nor would I declare a control failure acceptable simply because the overall quality rate improved.

## 6. Trace how operational capacity becomes a financial benefit

Capacity has to be put to use. The benefit owner should decide what will change in the workflow, staffing plan or service delivery as a result of the released effort.

In Period 2, suppose the fictional operations budget owner establishes that 20 of the 66.67 released hours displaced incremental paid overtime. The remaining 46.67 hours are allocated to other operational work.

If payroll evidence and the overtime counterfactual support a rate of INR 750 per displaced hour, the gross avoided expenditure in that period is INR 15,000.

The following fictional cash bridge separates expenditure from economic cost allocation.

| Item (INR) | Period 1 | Period 2 | Period 3 |
|---|---:|---:|---:|
| Original gross overtime forecast | 15,000 | 15,000 | 15,000 |
| Reforecast gross overtime benefit | 0 | 15,000 | 9,000 |
| Candidate gross overtime benefit | 0 | 15,000 | 9,000 |
| Finance-verified gross benefit in simulation | 0 | 15,000 | Pending |
| Assumed recurring incremental AI expenditure | 13,500 | 15,000 | 15,375 |
| Simulated net recurring cash impact, if expenditure verified | -13,500 | 0 | Pending |

The recurring expense assumptions use the hybrid model from article #18: INR 12,000 monthly fixed cost plus INR 3.75 per assisted case. In Period 2, 800 assisted cases result in INR 15,000 recurring expense. Assume for this exercise that the first two periods' expenses are supported by simulated finance records.

Period 3 has a provisional gross claim of INR 9,000 based on 12 potentially displaced overtime hours. It remains unverified pending payroll and attribution review.

The Period 2 cash bridge shows that gross overtime benefit is equal to recurring AI expenditure, despite the useful operational capacity improvement. This is not a statement that the initiative has no value, nor is it a complete investment return.

The INR 36,000 one-time implementation assumption from article #18 would enter a cash-flow analysis in the period it is actually paid. Its planning allocation of INR 3,000 per month is not another monthly cash payment. The table excludes one-time payments and commercial gains, and does not establish payback or net present value.

I would not add the labour-equivalent valuation of all released hours to the gross overtime reduction. Both measures share the same underlying labour mechanism.

## 7. Maintain a benefit ledger and evidence references

A practical framework needs a record that can be reconstructed during review.

I would keep two linked tables:

- A benefit register, keyed by benefit identifier and definition version.
- A period tracker, keyed by benefit identifier, definition version and reporting period.

The tracker records eligible volume, assisted volume, original forecast, reforecast, observed change, attributable estimate, verified value, unit, evidence references, review status and next owner action.

The [period tracker template](./resources/benefits-realisation/period-tracker-template.csv) and [worked period tracker](./resources/benefits-realisation/period-tracker-example.csv) demonstrate twelve records across the four benefits and three periods.

The example uses SIM-prefixed evidence references. These are invented identifiers that illustrate how references would be recorded; there are no actual payroll, time-study or approval records behind them.

A real implementation would store approved snapshots of source extracts, calculation versions, comparator decisions, sign-offs and adjustments in an appropriate access-controlled location. The benefit ledger is a reporting view, not the source evidence itself or an immutable audit log.

Do not publish sensitive enterprise records in a public repository.

## 8. Run a review cadence that results in decisions

I would embed benefits realisation into the existing governance rhythm rather than create a parallel reporting bureaucracy.

| Review | Proposed focus | Expected output |
|---|---|---|
| Weekly delivery review | Usage, eligibility, telemetry gaps and operational blockers | Assigned engineering or adoption action |
| Monthly benefits review | Forecast variance, source coverage, attribution and verification | Approved or held benefit claims and updated action plan |
| Quarterly portfolio review | Sustainment, overlapping benefits and funding implications | Continue, redirect, retire or request separate expansion decision |

The cadence is illustrative and should reflect the organization's risk and decision cycle.

For the fictional Period 3 review, I would record three actions: retain the adjusted manual comparator for B01, investigate any critical quality failures rather than rely on aggregate correctness, and hold B04 until the finance verifier accepts the overtime evidence.

The [period review template](./resources/benefits-realisation/period-review-template.md) includes a financial bridge, variance log, decision rationale, verification section and sustainment review.

A benefits review does not substitute for a release or scale authorization. Those decisions also require technical, security and operational evidence.

## 9. Make the framework reusable

The companion resources can be used without a particular automation platform or AI framework.

| Resource | Use |
|---|---|
| [Baseline and benefit charter (Markdown)](./resources/benefits-realisation/baseline-and-benefit-charter-template.md) | Define one measurement and ownership agreement |
| [Benefits register template (CSV)](./resources/benefits-realisation/benefits-register-template.csv) | Maintain the approved benefit definitions |
| [Period tracker template (CSV)](./resources/benefits-realisation/period-tracker-template.csv) | Capture forecast, observed, attributed and verified values |
| [Period review template (Markdown)](./resources/benefits-realisation/period-review-template.md) | Record reconciliation, owner decisions and follow-up |
| [Fictional register (CSV)](./resources/benefits-realisation/benefits-register-example.csv) | Study the four example benefit definitions |
| [Fictional tracker (CSV)](./resources/benefits-realisation/period-tracker-example.csv) | Study the twelve example reporting records |

Start with the [resource guide and data dictionary](./resources/benefits-realisation/README.md). The blank CSV files contain headers, not formulas or an automated dashboard. The worked files are separate and can be inspected or imported into an approved reporting environment.

I would begin with a small number of material benefits and only add measures that support a decision. More reporting fields do not necessarily produce better governance.

## My perspective

A successful transformation programme should be able to explain the difference between the value it expected, the improvement it observed and the benefit it can responsibly claim.

For RPA professionals moving towards Agentic AI Engineering, this means designing applications that can produce useful measurement evidence as well as functional outputs. For Forward Deployed Engineers, it means helping customers connect engineering improvements to the operational changes that make those improvements valuable.

For transformation leaders, it means establishing accountability that continues after the first demonstration or deployment.

Benefits realisation is not the last slide of a business case. It is the continuing work of making sure the organization achieves the outcome for which it invested.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [How to Measure the Business Value of Agentic AI Beyond FTE Savings](./measure-agentic-ai-business-value.md)
- [The Economics of an AI Agent: From Token Costs to Break-even](./ai-agent-economics.md)
- [How a Forward Deployed Engineer Takes an AI Prototype to an Enterprise Pilot](./fde-prototype-to-enterprise-pilot.md)
- [Benefits realisation resources](./resources/benefits-realisation/README.md)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*This is original proposed governance guidance, not a standardized benefits certification. All periods, values, approvals and evidence references are invented. Verified in this article refers exclusively to the simulated review. No actual benefits, financial savings, causal effects or operational measurements have been verified.*

[Back to the repository](./README.md)
