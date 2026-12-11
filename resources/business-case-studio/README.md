# AI Business Case Studio | product and methodology review

> **Optional advanced reference.** Start with the [developer calculator](../../docs/business-case-calculator/index.html). This retained model is not a prerequisite. Its detailed Excel companion remains a separate review artifact; the simplified calculator is the primary experience.

Status: v0.3 review prototype. Not a released enterprise financial product. The Agentic Transition, Shweta Gajbhiye.

## Try the standalone tool

[HTML application](../../docs/business-case-calculator/advanced.html) (GitHub displays the source; use Download raw file, save as index.html and open in a current browser). The single HTML file embeds all calculation and interface code. No Python, model key, backend or internet connection is required after downloading it.

[Engine source](../../docs/business-case-calculator/engine.js) | [Verification script](../../docs/business-case-calculator/verify.cjs).

The workspace opens with a conspicuously labelled fictional sample. Select Start blank case to clear numeric assumptions. Complete the base case, explicitly entering zero only where appropriate, and use Rebuild downside/upside to initialise the other cases. Change the baseline, then edit each alternative by its tab. Use USD for every monetary input. Detailed case schema 3 accepts USD only; valid USD schema 2 cases can be imported and upgraded without currency conversion. Non-USD and older schema 1 cases are rejected. Complete the detailed consumption inputs, save a completed three-case workspace as JSON and export monthly data or a draft forecast. Print or save the result to PDF through the browser.

The page makes no network calls, uses no automatic storage or analytics, and requires no registration. Hosting would still involve ordinary page retrieval from GitHub Pages. Local files may contain sensitive inputs: use only information authorized for your device and environment.

## Starting assumptions — USD, not market benchmarks

The sample is a newly constructed USD planning case, not an exchange-rate conversion of the previous example. Every value below is fictional. None is a claim about prevailing salaries, provider rates, implementation quotes, achievable quality or comparative performance. Replace inputs with the evidence listed before using a result for a decision.

| Common assumption | Starting value | Required real-world basis |
|---|---:|---|
| Eligible investigations per month | 1,000 | Deduplicated eligible population from process data |
| Horizon / annual growth | 12 months / 0% | Planning horizon and demand forecast |
| Annual discount rate | 10% | Finance-approved discount rate |
| Baseline active minutes per case | 12 | Time study including rework and fallback |
| Loaded labour value per hour | $30 | Finance-approved fully loaded resource cost |
| Productive hours per FTE/month | 160 | Actual productive availability |
| Baseline final correctness | 89.5% | Adjudicated representative final outcomes |
| Residual loss per incorrect outcome | $20 | Validated incremental impact; exclude counted labour |
| Baseline variable/fixed tech | $0 / $0 | Enter current avoidable or retained technology expense |
| Capacity converted to paid savings | 0% | Approved and evidenced displacement plan |
| Avoided paid labour rate | $40/hour | Actual avoidable rate, only used with nonzero conversion |
| Added paid labour rate / separate incremental contribution | $0 / $0 | Evidence of incremental expense or net cash benefit |

| Candidate input | RPA | Copilot | Hybrid | Agentic |
|---|---:|---:|---:|---:|
| Mature adoption | 60% | 80% | 80% | 85% |
| Ramp months | 3 | 3 | 3 | 3 |
| Fixed expense/month | $300 | $350 | $600 | $900 |
| Setup, month zero | $3,000 | $2,500 | $6,000 | $10,000 |
| Billable calls per assisted case | 0 | 1 | 2 | 5 |
| Uncached input tokens per call | 2,500 | 2,500 | 2,500 | 6,000 |
| Cached tokens per call | 0 | 0 | 0 | 0 |
| Output tokens per call | 500 | 500 | 500 | 1,000 |
| Tool charge per assisted case | $0.04 | $0.03 | $0.05 | $0.15 |

Illustrative token rates are $2 per million uncached input, $0.50 per million cached input and $8 per million output. They are not sourced provider quotes. Token counts have no cost effect when calls are zero. Other variable technology costs are zero for all options. Gate statuses start Open and evidence maturity starts Illustrative.

Each path cell below is **share of assisted cases / active minutes / final correctness / residual loss per incorrect outcome (USD)**. These are hypotheses that require independent evaluation, not inherent properties of an architecture.

| Candidate | Straight-through | Human review/correction | Fallback/unresolved |
|---|---|---|---|
| RPA | 55% / 0 / 96% / $20 | 25% / 5 / 95% / $20 | 20% / 14 / 89.5% / $20 |
| Copilot | 0% / 0 / 100% / $20 | 85% / 8 / 95% / $20 | 15% / 14 / 89.5% / $20 |
| Hybrid | 20% / 0 / 95% / $20 | 65% / 7 / 96% / $20 | 15% / 16 / 89.5% / $20 |
| Agentic | 40% / 0 / 93% / $30 | 45% / 8 / 95% / $30 | 15% / 18 / 89.5% / $20 |

Zero-minute paths assume no active planner effort for the defined case; they do not confer authority for external actions. Establish whether such paths are actually permissible. The zero-share copilot path's other values have no effect. Validate adoption with usage data, path shares with representative execution traces, minutes with observed effort, quality with reviewed final dispositions, losses with impact evidence, and technology and setup costs with quotes and actual metering. The current sample does not establish any of these.

## Worked independent reconciliation

Baseline monthly economic cost = 1,000 × (12/60 × $30 + 10.5% × $20) = $8,100. Twelve months = $97,200.

Hybrid mature month:
- 800 assisted, 200 non-assisted; assisted minutes = 20% × 0 + 65% × 7 + 15% × 16 = 6.95.
- Total hours = (800 × 6.95 + 200 × 12)/60 = 132.6667; valued labour = $3,980. Released capacity = 67.3333 hours.
- Expected correct = 800 × (20% × 95% + 65% × 96% + 15% × 89.5%) + 200 × 89.5% = 937.6. Expected residual loss = (1,000 − 937.6) × $20 = $1,248.
- Model charge = 800 × 2 × (2,500 × $2 + 500 × $8)/1,000,000 = $14.40. Tools = 800 × $0.05 = $40.
- Monthly economic cost = $3,980 + $1,248 + $14.40 + $40 + $600 = $5,882.40. Monthly incremental cash flow = −$654.40, with no cash conversion, incremental contribution or baseline tech savings.
- Adoption in months 1 and 2 is 26.6667% and 53.3333%; months 3–12 are 80%. Total assisted-case equivalents = 8,800 (not 9,600). Horizon cost = $49,780 labour + $15,828 expected loss + $158.40 model + $440 tools + $7,200 fixed + $6,000 setup = $79,406.40. Net cash = −$13,798.40. Economic advantage = $17,793.60, not a cash saving.

| 12-month result (USD) | Existing baseline | RPA | Copilot | Hybrid | Agentic |
|---|---:|---:|---:|---:|---:|
| Economic cost | $97,200 | $71,295 | $82,375.20 | $79,406.40 | $91,165.50 |
| Net incremental cash | Reference | −$6,864 | −$7,043.20 | −$13,798.40 | −$23,137.50 |
| Cash NPV (10% annual) | Reference | −$6,670.01 | −$6,814.99 | −$13,406.65 | −$22,472.78 |

All four forecasts have zero gross incremental cash benefit in the sample. Their cash ROI is −100% and no cash payback occurs within the horizon. This is not a conclusion that AI cannot deliver cash value; the sample deliberately has no evidenced cash-conversion or commercial-benefit assumption. RPA's lowest modeled economic cost does not establish fitness or superior real-world performance.

The annual economic and net cash totals were cross-checked with separate exact rational arithmetic in Python, independently of the JavaScript engine. That checks numerical reconciliation, not empirical inputs or independent professional financial assurance.

## v0.3: detailed costs, scenario workspace and evidence

All totals in the v0.2 worked base case remain unchanged. The new cost decomposition is a fictional allocation of those previously reviewed totals, not a supplier quotation.

| One-time setup cost category | RPA | Copilot | Hybrid | Agentic |
|---|---:|---:|---:|---:|
| Discovery | $300 | $250 | $600 | $1,000 |
| Build | $900 | $700 | $1,600 | $2,800 |
| Integration | $600 | $500 | $1,400 | $2,300 |
| Evaluation | $300 | $300 | $800 | $1,300 |
| Security | $250 | $250 | $600 | $1,000 |
| Training | $250 | $250 | $400 | $600 |
| Transition | $200 | $150 | $300 | $500 |
| Other | $200 | $100 | $300 | $500 |
| Total | $3,000 | $2,500 | $6,000 | $10,000 |

| Monthly fixed expense | RPA | Copilot | Hybrid | Agentic |
|---|---:|---:|---:|---:|
| Licences | $70 | $70 | $100 | $150 |
| Hosting | $40 | $50 | $100 | $150 |
| Storage | $10 | $10 | $30 | $50 |
| Monitoring | $30 | $40 | $70 | $100 |
| Support | $100 | $120 | $200 | $300 |
| Governance | $30 | $40 | $70 | $100 |
| Other | $20 | $20 | $30 | $50 |
| Total | $300 | $350 | $600 | $900 |

In a real assessment, use effort estimates and quotes for setup and billing or support forecasts for recurring costs. Do not include labour already captured in the processing paths. Include retained existing fixed costs in the candidate's future expense. Setup is charged once at month zero; fixed expenses recur every month. Model line 2 starts at zero; it can represent a second model or separate effective billing category. Avoid overlapping charges.

### Scenario construction

Each scenario is independently editable and uses the same calculation engine. The initial pessimistic stress case reduces initial volume and adoption by 20% and increases review minutes, setup, fixed operating costs and token prices by 20%. The initial optimistic stress case makes the opposite changes, capping adoption at 100%. Path quality, fallback shares, cash conversion and other inputs are unchanged unless the user edits them. These are sensitivity hypotheses, not probabilities or guaranteed rankings. Rebuilding alternative scenarios replaces their prior assumptions and evidence records. Compare equivalent architecture slots across scenarios; keep labels and decision scope consistent.

| Synthetic hybrid scenario | 12-month net cash | Cash NPV |
|---|---:|---:|
| Pessimistic | -$16,243.25 | -$15,790.01 |
| Base | -$13,798.40 | -$13,406.65 |
| Optimistic | -$11,376.08 | -$11,044.61 |

The sample keeps cash conversion at zero, so even the optimistic case has negative cash impact. Scenario outputs must not be treated as customer financial forecasts.

### Evidence and blank cases

The evidence register lets users select a numeric assumption and attach a source, owner and maturity (Unknown, Illustrative, Estimated or Measured). These are self-declarations; a source reference does not establish its accuracy. All synthetic inputs initially have no field-level evidence records. The live snapshot exposes all inputs and recorded evidence before the results. Clearing an input blocks financial calculations; zero is accepted only as an explicit numeric value. A blank workspace requires completion of all required fields across the four architectures in the active case. For portability, complete the base case and initialise the other two scenarios, then export the completed workspace.

## Product principles

- Neutral comparison: the existing process, traditional RPA, copilot, hybrid and agentic architectures are editable hypotheses, not predefined winners.
- The unit is an eligible business case, including non-adoption, errors and fallback; not a successful model call.
- Economic value, cash impact, capacity and quality remain separate. Cash conversion defaults to zero. No automatic release or investment recommendation.
- Each assumption requires a source, owner and evidence maturity for a real business case. The current interface supports a source/reference, accountable owner and declared maturity for each numeric input. Unrecorded fields remain unassessed; editing a value clears its associated record.
- Mandatory control status is self-reported, not an actual release approval. Keep critical outcome and authorization checks outside monetary trade-offs.

## Calculation contract v3

All monetary inputs and outputs use USD. Values are forecasts, not observed results. Financial amounts use JavaScript double precision; the UI rounds for display, exports preserve calculated precision. Mature economic parity is an approximate integer threshold, not cash payback. Validate actual finance cases independently.

### Population and processing paths

For month m starting at 1:

- V(m) = round(initial monthly eligible cases × (1 + annual volume growth) ^ ((m - 1)/12)).
- A(m) = mature adoption × min(1, m / ramp months), or mature adoption immediately when ramp = 0.
- Non-assisted cases (1 - A) retain baseline minutes, correctness, expected residual loss and variable technology cost.
- Assisted cases follow mutually exclusive straight-through, human review/correction or fallback paths. The three path shares must sum to 100%.
- Weighted minutes = (1 - A) × baseline minutes + A × sum(path share × path minutes).
- Weighted correct rate = (1 - A) × baseline correct rate + A × sum(path share × path final correct rate).
- Expected residual loss per eligible case = (1 - A) × baseline incorrect rate × baseline loss per incorrect outcome + A × sum(path share × path incorrect rate × path residual loss).

Use probabilities as fractions in the equations; UI percentages are converted. Include unsuccessful work before fallback in path effort. Final correctness must be measured after any review. Residual loss excludes labour and expenses already included. This formulation corrects the earlier teaching model's independence of adoption and outcome rates.

### Economic cost

For each of two model billing lines, charge per assisted case = billable calls × (uncached input tokens × input price + cached input tokens × cached price + output tokens × output price) / 1,000,000. Total model charge is the sum of both lines. Token quantities and rates use matching categories; calls and tokens are billable averages including retries. No automatic model pricing lookup.

Per-period technology cost includes model charges, metered tools, baseline per-case cost for non-assisted cases, alternative per-case technology costs for assisted cases (including retained legacy costs), and total future fixed monthly technology expense.

Economic cost per month = valued human effort + technology cost + expected residual loss. Horizon cost adds new setup expense once, at month zero. The existing process's sunk costs are excluded. Common costs must be entered consistently.

Economic advantage = baseline horizon cost minus alternative horizon cost. Cost per expected correct outcome = horizon economic cost / total expected correct final outcomes (undefined if zero).

Capacity = volume × (baseline minutes - alternative weighted minutes) / 60. Negative capacity means additional effort. Average monthly FTE-equivalent = total released hours / horizon months / productive hours per FTE.

Mature economic parity holds steady mature adoption and path mix, prices, unit losses and a straight-line setup allocation over the horizon. Where the alternative has a lower variable cost, threshold = max(0, ceiling(incremental fixed equivalent / per-case saving)). If variable costs are equal, parity is zero only if incremental fixed equivalent is nonpositive. A higher variable slope has no sustained parity. This is an approximate steady-state view, not a result of the growth/ramp cash-flow projection.

### Incremental cash flow

Setup is paid at month zero. Each later month:

- Gross labour cash benefit = max(released hours, 0) × entered conversion fraction × entered avoidable paid cost/hour.
- Additional paid labour expense = max(-released hours, 0) × entered incremental cost/hour.
- Technology delta = alternative technology cost minus current technology cost.
- Cash inflows / avoided expenditure = gross labour cash benefit + max(-technology delta, 0) + separately entered net incremental cash contribution per assisted case.
- Cash outflows = max(technology delta, 0) + additional paid labour expense.
- Net incremental cash = inflows minus outflows.

Only include costs that actually change or benefits that can be attributed to the initiative. Enter zero conversion if capacity does not displace paid work; a positive cash conversion is a forecast, not verification. Do not count labour displacement, technology savings or residual loss a second time in commercial contribution.

Undiscounted cash ROI = cumulative net incremental cash / total incremental outflows including setup; undefined when outflows are zero. NPV = -setup + sum(monthly net cash / (1 + annual discount rate) ^ (month / 12)). Payback means the first nonnegative month after the last negative cumulative balance within the modelled horizon, or month zero if never negative; no claim beyond horizon.

Sensitivity varies six inputs independently, using ±20% relative changes except cash conversion ±20 percentage points. No probability is attached; the result is not a confidence interval. Path correctness and costs remain constant within each path when adoption changes.

## Decision exhibits

Before the results, a live assumptions snapshot records every input for all four candidates and the baseline, including when printed. The comparison includes all five architectures, cost composition, cash NPV, ROI, payback, expected correct outcomes and declared gate status. The selected alternative shows a cumulative cash curve starting at setup, a component-level economic bridge, and an NPV sensitivity range with precise values. Each chart answers a decision question and retains the underlying figures. Charts use 16px labels and horizontal scrolling on narrow screens instead of compressing them.

## Forecast interoperability

Workspace export uses agentic-transition-workspace-v3 with three complete detailed USD cases. Import validates supported numeric fields, provenance records, bounds and path shares. A complete USD schema 2 case can also be imported; its aggregate costs enter the Other cost categories and its token inputs populate the first model line. A complete schema 3 case can be imported directly. Alternative scenarios are then initialized from it. Incomplete workspaces cannot yet be exported; this is a usability limitation. The draft forecast export uses schema agentic-transition-draft-forecast-v3, status DRAFT_NOT_APPROVED, the selected alternative, complete assumptions, monthly population and capacity/cash/quality projections and month-zero setup. It is NOT an approved business case or a verified benefits ledger. The [Benefits Realisation Workbench v0.1](../benefits-workbench/README.md) now recalculates and imports this exact export, records an explicit local approval, freezes the original forecast in normal interface operations and tracks observations, attribution and verification separately. The integrated workflow has been tested with a simulated interface, not a real browser.

CSV export provides numeric monthly forecast records, including month zero. CSV is not an Excel formula workbook. Browser print is not a controlled executive approval record.

## Verification and release checklist

Executed on the committed calculation source in a V8 JavaScript environment: 38 deterministic regression checks passed (27 previous checks and 11 detailed-model checks). The HTML was checked for engine embedding and JavaScript syntax; a simulated DOM exercise verified comparison rendering, chart generation, zero-adoption quality, invalid input blocking, reset, architecture tabs, scenario selection, blank-case blocking, assumption evidence invalidation and self-test wiring. This is not real browser execution or independent financial assurance.

Reproduce locally with Node.js 20+:

    node docs/business-case-calculator/verify.cjs

After changing engine.js, sync the standalone HTML and run the checks:

    node docs/business-case-calculator/verify.cjs --sync

Required before public release: real desktop/mobile browser tests, keyboard accessibility and visual review, export/import and offline download tests, independent finance review against known cases, blank/custom scenario usability, test extreme inputs and numeric precision, decide tool-specific licensing and verify the actual Pages URL. No existing licence terms changed.

## Scope and phased delivery

| Phase | Required deliverables |
|---|---|
| 1. Prototype (this branch) | Core path-weighted engine; five operating models; growth/ramp; cash and economic forecasts; decision exhibits; local export/import; validation evidence |
| 2. Release candidate (in progress) | Implemented in v0.3: blank case, editable optimistic/base/pessimistic scenarios, two model billing lines, itemised setup/recurring costs and field-level provenance. Outstanding: quick versus detailed UX, incomplete-draft saving, seasonality/stepwise costs or explicit overrides, independent finance review, offline and real-browser acceptance, formula-driven Excel companion |
| 3. Benefits Workbench (in progress) | v0.1: draft import and local approval, project/portfolio reporting, evidence, variance, attribution and verification, forecast handoff tests. Pending: custom benefit definitions, calendar alignment, Excel companion and real-browser validation |
| 4. Editorial and publishing | Rewrite articles #18 and #19 around tested tools; recalculate and revise #20; add tools to README; approve licence and configure GitHub Pages, then verify public rendering |

Existing Python economics and benefit CSV files remain teaching examples until the replacements are reviewed. Article #20's pull request remains open and must be reconciled with the new methodology before merge. No Pages settings or main-branch articles are modified in this review branch.

References for further methodology and publication review:
- FinOps Foundation, Unit Economics: https://www.finops.org/framework/capabilities/unit-economics/
- GitHub Docs, publishing sources: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

The calculations and sample assumptions are original teaching guidance, not a certified FinOps method or investment advice.
