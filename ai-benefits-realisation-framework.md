# How to Prove Your AI Solution Delivers Value

*Building a working AI solution is only half the job. Demonstrating what changed is the other half.*

**Shweta Gajbhiye**

---

When a developer demonstrates an AI-assisted workflow, the next question is often: has it actually made the business process better?

I would expect a Forward Deployed Engineer to help answer that question with evidence, not a list of successful demos.

This article continues the fictional USD business case from [The Economics of an AI Agent](./ai-agent-economics.md). Use the same [AI Business Case Calculator](./docs/business-case-calculator/index.html): load the worked example, freeze its original forecast and load the fictional pilot results in **Track pilot results**. No second application or spreadsheet is required.

## 1. Agree what success means before the pilot

I would agree three measures with the process owner.

| Measure | What the engineer needs to capture |
|---|---|
| Capacity | Eligible cases and total active human minutes, including review and fallback |
| Quality | Representative final correct outcomes, including unsuccessful and unassisted cases |
| Cash | Attributable paid expenditure avoided and additional expenditure, including setup |

The developer measures the workload and engineering outcomes. The process owner validates the comparator and operational outcome. Finance reviews cash claims. The control owner reviews required permissions, safety and operational readiness.

Keep the original forecast. Record any changed expectations separately; do not rewrite the original commitment after seeing results. The simplified calculator freezes the original plan for local comparison. Save the case before unlocking it; this local file is not an authenticated approval or immutable record.

## 2. Measure the whole population

An impressive successful-run latency is not a business outcome. Some cases are never assisted, some need correction and some fall back to the existing workflow.

The fictional pilot reports three months cumulatively:

| Input | Original plan | Actual |
|---|---:|---:|
| Eligible cases | 3,000 | 3,000 |
| Assisted cases | 1,600 | 1,600 |
| Active planner effort | 27,920 minutes | 29,200 minutes |
| Forecast release against original baseline | 134.67 hours | See calculation below |

The planned active effort is 36,000 baseline minutes minus 134.6667 × 60 = 27,920 minutes; the actual is 29,200. The original baseline is 12 minutes per case. The sample periods are deliberately uneven: month one releases no capacity, month two releases 33.33 hours, and month three shows a larger improvement. All numbers and references are fictional.

Record the final correct count (2,766 of 3,000), actual effort and supporting observation reference. Do not infer correctness from whether a model call completed.

## 3. Separate observation from attribution

The historical comparison suggests:

```text
(3,000 × 12 − 29,200) / 60 = 113.33 hours
```

However, assume a parallel workflow improvement in month three changes the volume-weighted comparable manual effort across the pilot to 11.6 minutes per case. The adjusted comparison gives:

```text
(3,000 × 11.6 − 29,200) / 60 = 93.33 hours
```

The difference of 20 hours is not credited to the AI initiative. Record the comparator and observation references. The result is an attributed estimate subject to business review, not proof of causation.

| Capacity measure | Hours |
|---|---:|
| Original forecast | 134.67 |
| Observed against historical baseline | 113.33 |
| Attributed estimate | 93.33 |
| Variance to original | -41.33 |

The pilot has achieved about 69.3% of the forecast capacity under the adjusted comparison. It has not met the original target.

Quality also illustrates the difference. Observed correctness is 92.2%, or +2.7 percentage points against the 89.5% historical baseline. The fictional adjusted comparator is 90.1%, leaving +2.1 points attributable. The original forecast was +2.84 points. Do not add monthly percentage-point improvements.

## 4. Do not claim cash until it is supported

Suppose the same cumulative pilot records $800 in attributable gross cash benefits, $2,100 of incremental recurring expense and $6,200 of actual setup expenditure.

The attributed net cash estimate is $800 − $2,100 − $6,200 = -$7,500, compared with the original forecast of -$7,908.80. That is a candidate estimate, not a verified improvement. Finance review is pending. The calculator withholds accepted net cash until the amount and review references are entered.

A missing approval is not a zero amount. A negative result remains negative. Never add the monetary value of released hours to paid labour displacement and claim both as savings.

## 5. Explain the result to leadership

The executive report includes the original plan, current attributed capacity and quality, the finance evidence status and the action needed. A developer should be able to say:

> The pilot has demonstrated operational improvement, but released capacity is below the agreed forecast. A concurrent process change explains part of the observed improvement. Finance has not yet accepted the cash estimate, and local control evidence remains open. I recommend resolving those gaps before expansion.

This is a stronger engineering contribution than simply saying the pilot saved 113 hours.

Keep the underlying time study, reviewed cases, cost records and approval evidence in an approved enterprise location. Enter references in the local tool, not confidential customer or payroll records. If actual inputs change, the calculator clears finance acceptance and requires review again.

## 6. Decide what to investigate next

Use the gap between forecast and actual to improve the system: review fallback traces, measure corrections, challenge adoption assumptions and validate integration reliability. Required quality and authority checks cannot be offset by a positive economic result.

The next article uses this same example to make a decision about scaling.

**[Continue: When a Successful AI Pilot Should NOT Be Scaled](./when-not-to-scale-ai-pilot.md)**

The more detailed [benefits methodology](./resources/benefits-workbench/README.md) remains an optional reference for teams that require period-level governance. The older register and CSV examples are historical teaching resources, not required for the developer workflow. No separate benefits workbook is planned.

**Transform the workforce, not just the workflow.**

*Part of The Agentic Transition. All results, evidence references and decisions are fictional. The local tool is not an authenticated enterprise audit system.*

[Back to the repository](./README.md)
