# When a Successful AI Pilot Should NOT Be Scaled

*Technical success is evidence of feasibility, not an obligation to expand.*

**Shweta Gajbhiye**

---

A pilot can work and still be the wrong investment to scale. This is where an RPA developer moving towards Agentic AI Engineering or Forward Deployed Engineering can make a difference: translate technical evidence into a clear recommendation for the Director of Automation.

Continue the same fictional order exception investigation case from [article #18](./ai-agent-economics.md) and [article #19](./ai-benefits-realisation-framework.md). Open the [AI Business Case Calculator](./docs/business-case-calculator/index.html), load the worked example, freeze its forecast and load the fictional pilot results. The executive summary is the decision record.

All amounts are USD and all inputs, outcomes and references are synthetic.

## 1. Distinguish three questions

| Question | Evidence |
|---|---|
| Does the design work? | Representative functional and quality evaluations |
| Does the pilot deliver the promised outcome? | Actual effort, quality, adoption, cost and comparator evidence |
| Is wider deployment justified? | Incremental economics, local readiness, mandatory gates and an accountable decision |

For this teaching case, assume the core technical demonstration works within its narrow tested scope. That does not establish local production approval or justify rollout.

The three-month pilot forecast was 134.67 hours of released capacity. The adjusted actual estimate is 93.33 hours. Quality improvement is +2.1 percentage points against an adjusted comparator, below the forecast of +2.84 points. The candidate cash estimate is -$7,500 versus a -$7,908.80 original forecast, but finance acceptance is pending. Mandatory control evidence is open.

I would not approve wider deployment from this evidence.

## 2. Challenge the economics of the next decision

The original annual forecast has an economic advantage of $17,793.60, but the expected cash impact is -$13,798.40 at zero conversion. That is a business case for potential operational value, not a proven cash-saving investment.

Use the calculator to save separate hypothetical cases and challenge demand, effort and recurring costs. Keep the other base assumptions, including 80% mature coverage, three-month ramp, $6,000 setup, $0.068 variable cost per assisted case, quality/loss inputs and zero cash conversion, unchanged.

| Scenario | Monthly cases | Assisted minutes | Future fixed expense/month |
|---|---:|---:|---:|
| Downside | 800 | 8.5 | $750 |
| Base | 1,000 | 6.95 | $600 |
| Upside | 1,200 | 6 | $450 |

These are independently editable stress cases, not probability forecasts. Quality, coverage and loss assumptions are held constant only to isolate these three drivers. A real change in case mix or design needs fresh evaluation.

At the stated zero conversion, each alternative consumes incremental cash. Better operational economics do not remove the need for a funded outcome. The following results were calculated using the same engine. Reproduce them by entering these inputs in the calculator.

| Scenario | Annual economic advantage | Annual net cash | Released capacity |
|---|---:|---:|---:|
| Downside | $4,338.88 | -$15,478.72 | 410.67 h |
| Base | $17,793.60 | -$13,798.40 | 740.67 h |
| Upside | $30,808.32 | -$12,118.08 | 1056.00 h |

## 3. Mandatory gates come first

I would require separate evidence of local data and identity permissions, integration contracts, representative critical quality checks, prohibited-action controls, manual fallback and recovery, operational ownership, and funding/benefit ownership. An open gate means evidence is missing; it does not prove a violation. A confirmed critical failure cannot be offset by a favourable ROI.

The original approved pilot scope, if any, is a separate decision. Do not expand permissions or deploy to a new region simply because a demonstration worked.

## 4. Choose the next action

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Pilot evidence"] --> B{"Mandatory gates<br/>satisfied?"}
    B -->|No| C["Hold live expansion"]
    B -->|Yes| D{"Incremental value<br/>justified?"}
    D -->|Yes| E["Bounded scale"]
    D -->|No| F["Redesign or stop"]
    C --> G["Resolve evidence<br/>or redesign"]
```

| Decision | When to choose it |
|---|---|
| Scale | Required gates pass and additional deployment has a defensible business outcome |
| Redesign | The outcome matters, but cost, review effort or reliability makes the current design unsuitable |
| Pause | Material evidence or an operational dependency is unresolved |
| Stop | No acceptable and credible option remains |

In the fictional case, I would choose **redesign with live expansion paused**. Improve review and fallback effort, obtain a finance review, and resolve the mandatory controls. If a smaller deterministic evidence summary can deliver the outcome, evaluate it before introducing more autonomy.

## 5. What I would present to the Director

**Decision requested:** authorize a limited offline redesign and evidence review within already approved team capacity. Do not authorize expansion funding or live access.

| Executive question | Answer from the fictional case |
|---|---|
| What did the pilot demonstrate? | Attributed capacity of 93.33 hours against 134.67 planned; attributed quality gain +2.1 pp |
| Is the financial case proven? | No. Candidate three-month net cash -$7,500; finance review pending |
| What should change? | Reduce review and fallback effort; challenge costs and adoption; evaluate simpler alternatives |
| What blocks release? | Mandatory controls and local evidence are open |
| When revisit? | After the owner-agreed evidence review; a proposed four-week time-box is illustrative |

Use the **Present to leadership** report to capture the decision, its rationale and the supporting assumptions. A short report should be enough to start the leadership conversation; detailed calculation evidence remains available on demand.

The director can fund a justified service or capacity outcome without a positive cash return, but the trade-off must be explicit. If evidence cannot support a viable, controlled option within the agreed time-box, stop the proposed expansion rather than continue indefinitely.

## My perspective

The engineer's contribution is not to make every AI project look attractive. It is to make the next decision more informed. A simpler solution may be the best result of a successful AI pilot.

**Transform the workforce, not just the workflow.**

*Part of The Agentic Transition. This is an illustrative executive recommendation, not an actual funding decision, pilot approval or financial forecast.*

[Back to the repository](./README.md)
