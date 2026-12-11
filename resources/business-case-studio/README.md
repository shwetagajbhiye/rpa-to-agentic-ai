# AI Business Case Studio | product and methodology review

Status: v0.1 review prototype. Not a released enterprise financial product. The Agentic Transition, Shweta Gajbhiye.

## Try the standalone tool

[HTML application](../../docs/business-case-calculator/index.html) (GitHub displays the source; use Download raw file, save as index.html and open in a current browser). The single HTML file embeds all calculation and interface code. No Python, model key, backend or internet connection is required after downloading it.

[Engine source](../../docs/business-case-calculator/engine.js) | [Verification script](../../docs/business-case-calculator/verify.cjs).

The case opens with a conspicuously labelled fictional sample. Change the baseline, then edit each alternative by its tab. Use one currency; changing the currency label does not convert values. Complete the detailed consumption inputs, save the case as JSON and export monthly data or a draft forecast. Print or save the result to PDF through the browser.

The page makes no network calls, uses no automatic storage or analytics, and requires no registration. Hosting would still involve ordinary page retrieval from GitHub Pages. Local files may contain sensitive inputs: use only information authorized for your device and environment.

## Product principles

- Neutral comparison: the existing process, traditional RPA, copilot, hybrid and agentic architectures are editable hypotheses, not predefined winners.
- The unit is an eligible business case, including non-adoption, errors and fallback; not a successful model call.
- Economic value, cash impact, capacity and quality remain separate. Cash conversion defaults to zero. No automatic release or investment recommendation.
- Each assumption requires a source, owner and evidence maturity for a real business case. The current interface captures a scenario-level maturity declaration, not field-level provenance.
- Mandatory control status is self-reported, not an actual release approval. Keep critical outcome and authorization checks outside monetary trade-offs.

## Calculation contract v1

All monetary inputs use a single user-selected currency. Values are forecasts, not observed results. Financial amounts use JavaScript double precision; the UI rounds for display, exports preserve calculated precision. Mature economic parity is an approximate integer threshold, not cash payback. Validate actual finance cases independently.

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

Model charge per assisted case = billable calls × (uncached input tokens × input price + cached input tokens × cached price + output tokens × output price) / 1,000,000. Token quantities and rates use matching categories; calls and tokens are billable averages including retries. No automatic model pricing lookup.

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

The comparison includes all five architectures, cost composition, cash NPV, ROI, payback, expected correct outcomes and declared gate status. The selected alternative shows a cumulative cash curve starting at setup, a component-level economic bridge, and an NPV sensitivity range with precise values. Each chart answers a decision question and retains the underlying figures. Charts use 16px labels and horizontal scrolling on narrow screens instead of compressing them.

## Forecast interoperability

Case export uses schema version 1 with the complete editable inputs. Import validates the supported fields, bounds, adoption rates and path shares before replacing the current case. The draft forecast export uses schema agentic-transition-draft-forecast-v1, status DRAFT_NOT_APPROVED, the selected alternative, complete assumptions, monthly population and capacity/cash/quality projections and month-zero setup. It is NOT an approved business case or a verified benefits ledger. The future Workbench will explicitly accept and version an approved baseline; it does not yet consume this export.

CSV export provides numeric monthly forecast records, including month zero. CSV is not an Excel formula workbook. Browser print is not a controlled executive approval record.

## Verification and release checklist

Executed on the committed calculation source in a V8 JavaScript environment: 23 deterministic regression checks passed. The HTML was checked for engine embedding and JavaScript syntax; a simulated DOM exercise verified comparison rendering, chart generation, zero-adoption quality, invalid input blocking, reset, architecture tabs and self-test wiring. This is not real browser execution or independent financial assurance.

Reproduce locally with Node.js 20+:

    node docs/business-case-calculator/verify.cjs

After changing engine.js, sync the standalone HTML and run the checks:

    node docs/business-case-calculator/verify.cjs --sync

Required before public release: real desktop/mobile browser tests, keyboard accessibility and visual review, export/import and offline download tests, independent finance review against known cases, blank/custom scenario usability, test extreme inputs and numeric precision, decide tool-specific licensing and verify the actual Pages URL. No existing licence terms changed.

## Scope and phased delivery

| Phase | Required deliverables |
|---|---|
| 1. Prototype (this branch) | Core path-weighted engine; five operating models; growth/ramp; cash and economic forecasts; decision exhibits; local export/import; validation evidence |
| 2. Release candidate | Quick versus detailed UX; blank case; editable optimistic/base/pessimistic scenarios; model-by-model billing and cost categories; seasonality/stepwise costs or explicit manual overrides; field-level provenance; review of cash assumptions; offline and browser acceptance; formula-driven Excel companion |
| 3. Benefits Workbench | Project/portfolio reporting; approved forecast import; actual evidence, variance, attribution, verification and overlapping-benefit controls; Excel companion; test forecast handoff and revisions |
| 4. Editorial and publishing | Rewrite articles #18 and #19 around tested tools; recalculate and revise #20; add tools to README; approve licence and configure GitHub Pages, then verify public rendering |

Existing Python economics and benefit CSV files remain teaching examples until the replacements are reviewed. Article #20's pull request remains open and must be reconciled with the new methodology before merge. No Pages settings or main-branch articles are modified in this review branch.

References for further methodology and publication review:
- FinOps Foundation, Unit Economics: https://www.finops.org/framework/capabilities/unit-economics/
- GitHub Docs, publishing sources: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

The calculations and sample assumptions are original teaching guidance, not a certified FinOps method or investment advice.
