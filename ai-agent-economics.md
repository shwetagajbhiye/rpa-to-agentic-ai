# The Economics of an AI Agent: From Token Costs to Break-even

*The best AI architecture is not necessarily the most autonomous one. It is the one that delivers the required outcomes at a sustainable cost.*

**Shweta Gajbhiye**

---

An AI agent that costs INR 2 in model usage per investigation may appear inexpensive.

But what if a planner must spend several minutes reviewing its output? What if the agent calls multiple tools, some cases require a manual fallback, and the application needs dedicated support and integration infrastructure?

The cost of an AI agent is not the price of a model call.

In [How to Measure the Business Value of Agentic AI Beyond FTE Savings](./measure-agentic-ai-business-value.md), I explored the difference between released capacity, quality improvements, commercial benefits and actual financial savings.

Here, I turn those concepts into an engineering economics model. I compare three approaches to the fictional distribution company's order investigations and provide a reusable Python calculator with executed automated tests.

All rates, prices, financial amounts, architecture behaviours and outcome probabilities are synthetic assumptions. They are not current provider prices, measured customer results or a forecast for a real organization.

## 1. Compare the same business outcome, not the same number of model calls

I would compare architectures against a consistent population of eligible order investigations.

| Architecture | Operating pattern |
|---|---|
| Manual | Planners collect evidence, interpret records and resolve cases using the existing process |
| Hybrid RPA + AI | Deterministic integration and evidence validation support a bounded AI summary; planners review the results and investigate unresolved cases |
| Agent-led | A bounded agent selects approved read operations and assembles recommendations; planners retain decision authority and handle review and fallback |

Agent-led does not mean unsupervised. All three approaches must preserve the business scope, data permissions and authority boundaries. No customer messages, order changes or delivery commitments are delegated to these proposed AI applications.

The comparison should include the same eligible population, including non-adoption, errors, abandoned assistance and manual fallback. A cheap successful model call is not the same thing as a cheap resolved business case.

The calculator models the costs of the operating patterns; it does not implement or run any of these architectures.

## 2. Build the cost model in layers

I would capture each cost separately so that the team can identify which architectural choices drive the result.

| Cost component | What to include |
|---|---|
| Human effort | Active investigation, review, corrections, escalation and fallback |
| Model inference | Billable input and output tokens, including repeated calls and failed attempts where charged |
| Tools and variable services | Metered retrieval, connector, search, execution and other usage charges |
| Fixed recurring expense | Incremental hosting, support, monitoring and recurring integration expense |
| One-time implementation | Incremental delivery and integration expenditure allocated over an agreed planning horizon |
| Expected residual loss | Incremental consequences of incorrect or unresolved outcomes, excluding costs already counted elsewhere |

A production assessment may also need security evaluation, data preparation, licensing, model experimentation, idle capacity, onboarding, training and ongoing changes. Include these in the relevant cost categories when supported by evidence.

I use a simple monthly equivalent economic cost here:

```text
Total economic cost = valued labour effort
                    + model charges
                    + variable tool charges
                    + fixed monthly expense
                    + monthly allocation of implementation cost
                    + expected residual loss
```

This is not a cash-flow statement. The loaded labour rate values resource consumption, the implementation allocation spreads a one-time cost, and expected loss represents a modeled risk cost rather than a guaranteed invoice.

A cash-based investment case would separately record incremental paid expenditure, timing of setup payments, finance-validated savings or incremental contribution, and any evidenced losses. Do not treat labour-equivalent capacity as realized cash savings or add it again as a benefit in the same economic comparison.

## 3. Calculate model costs from billable work

The basic token calculation for one model request is:

```text
Model charge = (Input tokens × Input price per million
              + Output tokens × Output price per million) / 1,000,000
```

An agent may make multiple requests while investigating a case. The useful quantity for an economic model is therefore the expected cost per assisted case across the whole run, including repeated context, retries and failed calls where billed.

For the hybrid architecture, assume two calls per assisted case, each with an average of 2,500 input tokens and 500 output tokens. Use fictional rates of INR 200 per million input tokens and INR 800 per million output tokens.

```text
Charge per call = (2,500 × 200 + 500 × 800) / 1,000,000
                = INR 0.90
Charge per assisted case = 2 × 0.90 = INR 1.80
```

At 80% adoption across 1,000 eligible cases, the monthly charge is:

```text
800 assisted cases × INR 1.80 = INR 1,440
```

For the agent-led alternative, assume five calls per assisted case, 6,000 input tokens and 1,000 output tokens per call. At the same synthetic rates, the model charge is INR 10 per assisted case.

These averages are deliberately simplified. In a real system I would collect billable usage by run and model, use the applicable pricing categories and include caches, batch discounts, reasoning tokens or other charges according to the actual provider contract. Do not multiply unrelated averages if they fail to represent the total billable work. The teaching calculator assumes a single effective price pair and billable-token averages across calls.

## 4. Account for adoption and human review

The previous business-value example used 1,000 eligible investigations, 80% adoption of assistance, twelve active minutes per manual case and seven active minutes per assisted case.

I retain those assumptions for the hybrid architecture.

```text
Total active minutes = Volume × [(1 - adoption) × manual minutes
                                  + adoption × assisted minutes]
```

The assisted minutes include review, corrections and manual fallback for attempted assisted cases. Cases that never use assistance retain the manual time. The two groups are disjoint.

At INR 600 per labour hour:

```text
Manual labour = 1,000 × 12 × 600 / 60 = INR 120,000

Hybrid labour = (200 × 12 + 800 × 7) × 600 / 60
              = INR 80,000
```

The INR 40,000 difference is valued capacity, consistent with the preceding article. It is not an established reduction in payroll expenditure.

For the new agent-led scenario, I assume that all eligible cases attempt assistance and average 6.5 active planner minutes, including correction and fallback. The result is INR 65,000 of valued labour effort.

These are synthetic workflow assumptions. Greater autonomy does not guarantee lower review effort, and a real experiment must establish that relationship.

## 5. Include the cost of incorrect and unresolved outcomes

I would not compare operating cost alone when architectures produce different business outcomes.

For this teaching example, define three mutually exclusive final outcome categories across all eligible cases:

- Missed genuine delivery risk.
- Unnecessary alert for a non-risk case.
- Unresolved case at the agreed measurement cutoff.

The remaining cases are assumed to have correct final alert/no-alert dispositions. This simplified classification is not a measure of every recommendation or factual claim.

The rates are proportions of the entire eligible population, not conditional false-negative or false-positive rates. For example, fifteen missed risks out of 1,000 eligible cases is 1.5%, even though the missed-risk rate among 100 genuine risk cases is 15%.

The expected residual cost is:

```text
Expected loss = Volume × sum(outcome probability × incremental loss per outcome)
```

For the example, assume an average incremental residual cost of INR 500 per missed risk, INR 50 per unnecessary alert and INR 200 per unresolved case. These are invented amounts, not estimates derived from actual delivery penalties. They exclude planner effort and other costs already counted in the model.

A missed risk is not necessarily a missed delivery or an incurred penalty. The loss assumption represents an average expected consequence conditional on the outcome, including cases where the actual financial loss may be zero.

I would estimate those probabilities and incremental impacts with operations and finance in a real engagement. Mandatory security, safety and authority controls remain release gates; I would not make an unauthorized action acceptable by assigning it a small expected cost.

## 6. Compare three architectures with explicit assumptions

The manual and hybrid assumptions extend the previous fictional 1,000-case comparison. The agent-led alternative introduces a new hypothetical outcome distribution.

All monetary figures are INR. Token rates are per million tokens; tool costs are per assisted case.

| Input | Manual | Hybrid | Agent-led |
|---|---:|---:|---:|
| Eligible cases per month | 1,000 | 1,000 | 1,000 |
| Adoption | 0% | 80% | 100% |
| Manual minutes per non-assisted case | 12 | 12 | 12 |
| Minutes per assisted case | N/A | 7 | 6.5 |
| Loaded labour cost per hour | 600 | 600 | 600 |
| Model calls per assisted case | 0 | 2 | 5 |
| Input tokens per call | 0 | 2,500 | 6,000 |
| Output tokens per call | 0 | 500 | 1,000 |
| Input price per million | N/A | 200 | 200 |
| Output price per million | N/A | 800 | 800 |
| Other metered tool cost | 0 | 1.95 | 5 |
| Fixed incremental monthly expense | 0 | 12,000 | 18,000 |
| One-time incremental implementation | 0 | 36,000 | 72,000 |
| Allocation horizon (months) | 12 | 12 | 12 |
| Missed risks / all eligible cases | 1.5% | 0.8% | 1.2% |
| Unnecessary alerts / all eligible cases | 9% | 6% | 8% |
| Unresolved / all eligible cases | 0% | 0% | 2% |

Common existing fixed overheads are assumed equal and excluded. The hybrid recurring technology expense is INR 15,000 at the illustrated volume (INR 12,000 fixed plus INR 3,000 model and tool charges), consistent with the preceding article. The new one-time implementation estimate is allocated separately, adding INR 3,000 per month over twelve months.

This is a straight-line planning allocation, not an accounting depreciation policy. The model assumes constant monthly volume and rates within the planning horizon, without discounting, taxes or residual asset value. For a genuine capital or operating expenditure decision, finance should validate the cash-flow treatment.

## 7. Interpret the calculated economics

The executable calculator produces the following monthly equivalent costs at 1,000 eligible cases.

| Cost or outcome | Manual | Hybrid | Agent-led |
|---|---:|---:|---:|
| Valued labour | 120,000 | 80,000 | 65,000 |
| Token charges | 0 | 1,440 | 10,000 |
| Tool charges | 0 | 1,560 | 5,000 |
| Fixed recurring expense | 0 | 12,000 | 18,000 |
| Setup allocation | 0 | 3,000 | 6,000 |
| Expected residual loss | 12,000 | 7,000 | 14,000 |
| **Total modeled economic cost** | **132,000** | **105,000** | **118,000** |
| Expected correct final dispositions | 895 | 932 | 888 |
| Cost per eligible case | 132.00 | 105.00 | 118.00 |
| Cost per expected correct disposition | 147.49 | 112.66 | 132.88 |

The denominator for cost per expected correct disposition excludes missed risks, unnecessary alerts and unresolved cases; the numerator includes costs across all eligible cases. It is a ratio of expected monthly totals, not an average of individual successful-run costs.

Under these assumptions, the hybrid option has a monthly economic cost INR 27,000 lower than the manual baseline, about 20.45%. It also has the lowest cost per expected correct disposition.

The agent-led option releases more planner capacity but consumes more model and tool resources, requires greater fixed expense and has a higher expected residual loss. That makes it more expensive than the hybrid alternative in this example.

None of these differences are realized savings. I would also require separate acceptance evidence for critical outcomes, permission boundaries and operational readiness before choosing an architecture.

## 8. Calculate break-even volume

When the variable economic cost per case and fixed monthly equivalent cost remain constant, the total can be expressed as:

```text
Monthly cost = Fixed monthly equivalent + Volume × Variable cost per case
```

The calculated cost functions for the fictional architectures are:

| Architecture | Fixed monthly equivalent | Variable cost per eligible case |
|---|---:|---:|
| Manual | 0 | 132 |
| Hybrid | 15,000 | 90 |
| Agent-led | 24,000 | 94 |

I define sustained cost parity as the smallest nonnegative whole monthly volume at or above which the candidate remains no more expensive than the baseline under the linear assumptions.

If the candidate has a lower variable cost and higher fixed cost:

```text
Break-even volume = ceiling(Additional fixed cost / Variable saving per case)
```

Hybrid versus manual:

```text
ceiling(15,000 / (132 - 90)) = 358 eligible cases per month
```

At 357 cases, hybrid costs INR 47,130 and manual costs INR 47,124. At 358 cases, hybrid costs INR 47,220 and manual costs INR 47,256.

Agent-led versus manual:

```text
ceiling(24,000 / (132 - 94)) = 632 eligible cases per month
```

Agent-led has both higher fixed and higher variable cost than hybrid in this example. It therefore has no sustained cost parity against hybrid.

The code handles equal variable costs, zero or negative incremental fixed costs and a candidate with a higher variable slope. A higher-slope candidate might be cheaper at very low volumes if its fixed cost is lower, but it cannot stay cheaper at all larger volumes. In that case the function returns None for sustained parity.

This is a volume threshold for modeled economic cost, not a cash payback period or a guarantee of profitability. Staffing steps, model discounts, capacity limits, volume-dependent quality and changing operating conditions can invalidate the linear relationship.

## 9. Test the sensitivity before making a decision

I would not treat one volume forecast as a reliable basis for scale.

The calculator produces the following cost comparison.

| Monthly eligible cases | Manual | Hybrid | Agent-led |
|---:|---:|---:|---:|
| 100 | 13,200 | 24,000 | 33,400 |
| 350 | 46,200 | 46,500 | 56,900 |
| 358 | 47,256 | 47,220 | 57,652 |
| 1,000 | 132,000 | 105,000 | 118,000 |
| 2,000 | 264,000 | 195,000 | 212,000 |

At 100 eligible cases, the manual workflow has the lowest modeled cost. At 1,000 cases, the hybrid architecture has the lowest modeled cost. The same application can have different economics at different volumes.

I would also test the assumptions that are most uncertain. Here are three independent, calculated changes to the hybrid scenario at 1,000 eligible cases, keeping other inputs unchanged.

| Change from hybrid base case | Monthly economic cost | Sustained parity versus manual |
|---|---:|---:|
| None | 105,000 | 358 cases |
| Assisted review and handling time rises from 7 to 10 minutes | 129,000 | 834 cases |
| Both input and output token prices double | 106,440 | 370 cases |
| Missed-risk rate rises from 0.8% to 1.5% of eligible cases | 108,500 | 390 cases |

The strongest of these illustrative sensitivities is the increase in human effort. It adds INR 24,000 of valued labour per month, compared with INR 1,440 for doubling the assumed token prices.

This is not a universal ranking of cost drivers. It depends on the workload and rates. A model-intensive task could show the opposite relationship.

If changing adoption or case mix, I would also reconsider the overall outcome rates instead of treating them as independent of the workflow. Holding them constant is a scenario assumption, not a causal forecast.

## 10. Run the reusable Python economics calculator

The companion example is in [examples/ai-economics](./examples/ai-economics/README.md).

```text
examples/ai-economics/
  economics.py
  scenarios.json
  test_economics.py
  README.md
```

The implementation uses a frozen Scenario dataclass, Decimal for financial calculations, Fraction for exact linear break-even coefficients, and unittest for regression checks. It needs no third-party packages, model API or external data.

From a local copy of the repository:

```bash
cd examples/ai-economics
python economics.py
python -m unittest -v
```

The scenario file stores decimal numbers as strings to avoid binary floating-point input conversion. Change these strings to reflect your approved assumptions. Use one consistent currency for all inputs. The example does not validate exchange rates or convert currencies.

A simple sensitivity experiment is:

```python
from dataclasses import replace
from decimal import Decimal
from economics import load_scenarios, break_even

manual, hybrid, agent = load_scenarios("scenarios.json")
slower_review = replace(hybrid, assisted_minutes=Decimal("10"))

print(slower_review.costs(1000)["total"])
print(break_even(manual, slower_review))
```

The calculated output is INR 129,000 of monthly economic cost and a parity threshold of 834 eligible cases.

The loader and model are designed for trusted local planning inputs, not an untrusted financial data API. They validate finite nonnegative Decimal values, adoption, disjoint outcome rates, planning horizon and volume. The code does not validate every real-world relationship or the economic credibility of supplied assumptions. Financial output uses Decimal's active precision; displayed currency amounts are rounded only for presentation. The break-even calculation uses exact rational coefficients so recurring decimal divisions cannot move the integer threshold.

## 11. Executed automated test evidence

I ran the final suite locally with Python 3.13.5.

```text
Ran 17 tests in 0.002s

OK
```

| Test area | Executed checks |
|---|---|
| Architecture totals | Manual, hybrid and agent-led monthly cost totals |
| Metered costs | Token formula and partial adoption, including tool charges |
| Outcome economics | Expected loss and correct-outcome denominator |
| Fixed costs | Implementation allocation |
| Break-even | Whole-volume rounding, boundary crossing, no parity against hybrid and equal slopes |
| Numerical precision | Exact parity with a repeating fractional unit cost |
| Sensitivity | Higher assisted handling effort |
| Edge cases | Zero volume and zero expected correct outcomes |
| Input validation | Invalid outcome rates, financial values, horizon and volume |

The initial test run exposed a numerical precision issue in labour calculation: dividing minutes into hours before multiplying by the hourly rate produced a tiny Decimal rounding residual. I corrected the calculation order and added a regression test for an exact parity boundary involving a recurring decimal fraction. All seventeen final test methods passed.

The three committed source and fixture files match the Git blob hashes of the locally executed copies. The [example README](./examples/ai-economics/README.md) records the hashes and reproduction commands.

The test runtime is an observation, not a benchmark. These are deterministic calculation tests, not agent evaluations, provider invoice reconciliations or validated forecasts. No CI run or actual enterprise cost measurement was performed.

## 12. What I would instrument in a real system

The spreadsheet or Python model is only as credible as the evidence supplied to it.

| Evidence source | What I would capture |
|---|---|
| Application and model telemetry | Case and run identifiers, model versions, billed tokens, calls, retries and usage charges |
| Tool and infrastructure invoices | Metered service cost and recurring expense allocation |
| Operational study | Actual active human effort, adoption, corrections and fallback |
| Reviewed outcomes | Correct, missed, unnecessary and unresolved dispositions across eligible cases |
| Finance and operations | Validated incremental costs, expected loss assumptions and evidence of realized benefits |
| Delivery records | Setup, integration, support and ongoing change expenditure |

I would collect approved, necessary measurements without logging sensitive records or credentials. Reconcile metered usage with invoices and distinguish measured data from estimates.

The next decision would be to compare the measured economic model with mandatory quality and control gates and the intended business outcomes. A lower calculated cost cannot override those requirements.

## My perspective

I believe economics should become part of an AI engineer's design discipline.

The number of model calls, context size, tool selection, failure handling and review experience are not merely technical decisions. They influence the resources needed to deliver a business outcome.

For RPA professionals, this builds on the familiar discipline of evaluating transaction volumes, handling times and exception effort. The new challenge is to include model usage, integration complexity, adaptive execution and uncertainty without losing the ability to explain the economics.

I would favour the simplest architecture that meets the required business outcomes and control boundaries at a sustainable cost. Sometimes that is a deterministic workflow. Sometimes it is a hybrid system. Sometimes additional autonomy creates enough value to justify its cost.

The important thing is to make the decision using evidence, rather than the appeal of the technology.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [How to Measure the Business Value of Agentic AI Beyond FTE Savings](./measure-agentic-ai-business-value.md)
- [RPA, Copilot or AI Agent? A Practical Enterprise Decision Framework](./rpa-copilot-or-agent.md)
- [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md)
- [How a Forward Deployed Engineer Takes an AI Prototype to an Enterprise Pilot](./fde-prototype-to-enterprise-pilot.md)
- [Python economics calculator and tests](./examples/ai-economics/README.md)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The economic model is illustrative and uses synthetic prices, volumes and outcome probabilities. Its calculations and seventeen local tests were executed, but no commercial architecture, business case, actual provider prices, financial outcome or enterprise investment has been validated.*

[Back to the repository](./README.md)
