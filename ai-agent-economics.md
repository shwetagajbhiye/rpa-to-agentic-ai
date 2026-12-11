# The Economics of an AI Agent: From Token Costs to Break-even

*An engineer should be able to explain not only how a solution works, but why it is worth building.*

**Shweta Gajbhiye**

---

A developer proposes an AI-assisted order exception workflow. The Director of Automation asks: how much will it cost, what work will it remove, and how will we know the investment is worthwhile?

I would want the developer to answer those questions without becoming a finance specialist.

**[Open the AI Business Case Calculator](./docs/business-case-calculator/index.html).** Download the raw HTML file and open it in your browser. Start with the worked example or your own case. It runs locally, without a spreadsheet, account or API key. This is a review version; no live website deployment is claimed.

## 1. Start with the process, not the model

Before selecting an architecture, identify the eligible transactions, the current workload and the business outcome. Ask whether deterministic RPA, a copilot or a hybrid workflow is sufficient. Additional autonomy must earn its place.

For the fictional distribution company, the proposed hybrid solution retrieves and validates order and shipment evidence deterministically, uses AI to interpret the evidence, and preserves planner authority. It does not send customer communications or modify orders.

These are the starting assumptions in the calculator. All monetary amounts are USD; all inputs are fictional, not provider prices, salaries, quotes or measured results.

| Assumption | Sample |
|---|---:|
| Eligible cases per month | 1,000 |
| Current active minutes per case | 12 |
| Average active minutes per assisted case | 6.95 |
| Mature coverage / ramp | 80% / 3 months |
| Loaded labour value | $30/hour |
| One-time implementation | $6,000 |
| Future fixed technology cost | $600/month |
| Future variable technology cost | $0.068/assisted case |
| Current fixed and variable technology costs | $0 (illustrative assumption) |
| Horizon | 12 months |
| Capacity converted to cash / avoidable paid rate | 0% / $40 per hour |
| Additional paid cost if workload increases | $0/hour |
| Current / assisted final correctness | 89.5% / 94.825% |
| Expected residual loss per incorrect case | $20 |

The quality and loss inputs are optional. If they are unknown, omit them and report an economic cost comparison excluding expected loss. Do not invent an accuracy rate. Unknown required cost inputs must be completed rather than silently treated as zero.

## 2. Understand how your engineering design drives cost

The assisted average is not the time taken by the model. It includes the active work performed by people across three mutually exclusive outcomes.

| Assisted path | Share | Active minutes | Correctness |
|---|---:|---:|---:|
| No active planner effort for this case | 20% | 0 | 95% |
| Human review and correction | 65% | 7 | 96% |
| Manual fallback | 15% | 16 | 89.5% |

Weighted assisted effort = 0.20 × 0 + 0.65 × 7 + 0.15 × 16 = 6.95 minutes. Weighted assisted correctness = 94.825%. These rates assume the same $20 expected residual loss per incorrect outcome across paths. No planner effort does not mean permission to take an external action; the authority boundary still applies.

At mature coverage, 800 cases attempt assistance and 200 remain manual. Total active effort is (800 × 6.95 + 200 × 12) / 60 = 132.67 hours. Relative to 200 manual hours, that releases 67.33 hours per mature month. If coverage is zero, neither the effort nor quality improvement is credited.

For inference, assume two billed requests per assisted case, each with 2,500 uncached input tokens and 500 output tokens, at synthetic rates of $2 and $8 per million respectively. Each request costs $0.009, or $0.018 per assisted case. Add $0.05 in metered tool usage to get $0.068 per assisted case.

Include billed retries, failed calls, retrieval and tool costs. For a quick case, enter the combined per-case charge. For a more detailed model, see the optional reference linked inside the calculator. Costs for setup, support, integration, security and monitoring must also be included. Do not count the same effort in two cost categories.

## 3. Read the business case

The calculator ramps coverage to 26.67%, 53.33% and 80% in the first three months, then holds it steady. Across twelve months it forecasts 8,800 assisted-case equivalents. The following amounts reconcile with the previously tested detailed hybrid model.

| 12-month economic cost (USD) | Current | Proposed |
|---|---:|---:|
| Valued human effort | 72,000.00 | 49,780.00 |
| Expected residual loss | 25,200.00 | 15,828.00 |
| Technology | 0.00 | 7,798.40 |
| Setup | 0.00 | 6,000.00 |
| **Total** | **97,200.00** | **79,406.40** |

The modeled economic advantage is $17,793.60 (18.3%). The operational capacity released is 740.67 hours. The expected loss reduction is an estimate, not realised money.

The initial cash conversion assumption is zero, so the year-one incremental cash impact is **-$13,798.40**, including setup. An economic advantage is not proof of budget savings.

If $40 of avoidable paid expenditure can genuinely be displaced per released hour, undiscounted cash parity requires about 46.6% of the 740.67 released hours to displace paid work. At 50%, the modeled net cash is about +$1,014.93. A payroll or contractor commitment must support that assumption. Cash conversion is not a target to enter just to make the ROI positive.

I would show both economic and cash results to the Director. The business may choose to fund a service improvement even without short-term cash payback, but it should do so explicitly.

## 4. Challenge the assumptions

Try changing the following values one at a time in the same calculator.

| Challenge | What to investigate |
|---|---|
| Coverage falls | Which cases cannot benefit from the design? |
| Assisted effort increases | Are people correcting outputs or investigating failed calls? |
| Technology cost increases | Are retries, tool calls or recurring integration expenses missing? |
| Cash conversion remains zero | Is the business buying capacity or an actual expenditure reduction? |
| Quality is unknown | What representative evaluation evidence is required? |

Do not compare architecture names as if they implied performance. Compare alternative inputs under the same eligible population and authority boundaries. The quick calculator compares the current process with one candidate at a time; save separate cases if evaluating alternatives.

## 5. Turn the analysis into an executive recommendation

Use **Present to leadership** to print the executive summary. It contains the problem, proposed architecture, investment, capacity, economic cost difference, net cash, material assumptions, risks and the decision requested. The print layout is designed to be concise; browser printing still requires verification.

For this fictional proposal, my recommendation is to request a bounded pilot to validate effort, quality and costs, not to approve a broad rollout.

The next article shows how to use the same calculator to track actual pilot results and challenge the original business case.

**[Continue: How to Prove Your AI Solution Delivers Value](./ai-benefits-realisation-framework.md)**

## Optional engineering reference

The simplified interface reuses the existing JavaScript calculation engine. The [technical methodology](./resources/business-case-studio/README.md) retains detailed cost categories, scenarios and financial formulas. The older [Python example](./examples/ai-economics/README.md) remains a historical INR teaching fixture for reproducibility, not the current USD business case. Neither is needed to use the calculator.

Run the review checks with the verification scripts in the calculator directory. These validate calculations and simulated interface behaviour, not actual financial returns or deployment readiness.

**Transform the workforce, not just the workflow.**

*Part of The Agentic Transition. Independent, vendor-neutral engineering guidance. All figures are fictional; no enterprise financial outcome is claimed.*

[Back to the repository](./README.md)
