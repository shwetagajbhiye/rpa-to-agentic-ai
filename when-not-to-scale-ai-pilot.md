# When a Successful AI Pilot Should NOT Be Scaled

*Technical feasibility is not an obligation to scale.*

**Shweta Gajbhiye**

---

Imagine that an enterprise has completed a successful, tightly controlled AI pilot.

The system helps operations planners investigate delivery risks, reduces handling effort and improves the quality of decisions. The sponsor wants to extend it to another region.

Should the organization approve the rollout?

I would not make that decision from the pilot's success alone. A successful pilot demonstrates something about the environment, users, process and controls that were evaluated. Expansion introduces a different investment decision.

In [How to Measure the Business Value of Agentic AI Beyond FTE Savings](./measure-agentic-ai-business-value.md), I explored the outcomes worth measuring. In [The Economics of an AI Agent: From Token Costs to Break-even](./ai-agent-economics.md), I built a reusable calculator for comparing architectures. In [How to Build an AI Benefits Realisation Framework](./ai-benefits-realisation-framework.md), I introduced the evidence and ownership needed to verify benefits.

Here, I bring those resources together in a worked executive decision. The question is not whether we can build an AI system. It is whether the next deployment deserves additional resources.

All organizations, approvals, volumes, costs, thresholds and decisions in this example are fictional. The calculations have been executed locally, but no enterprise pilot, customer engagement or financial approval has occurred.

## 1. Separate four decisions that are often confused

| Decision | Question | Appropriate evidence |
|---|---|---|
| Technical feasibility | Can the solution perform the intended task? | Representative tests and working implementation |
| Pilot acceptance | Can a defined group use it within the approved operating boundary? | Evaluations, controls, operational approval and user evidence |
| Benefits realisation | Did the intended outcomes materialise in that population? | Baseline, comparator, attribution and owner verification |
| Expansion | Is additional deployment justified in the proposed environment? | Incremental economics, demand, local controls, readiness and accountable funding decision |

A yes to one question does not automatically answer the next.

Expansion might increase transaction volumes while reducing the proportion of cases that actually benefit from adaptive investigation. The receiving region might have a more efficient existing process, a different integration contract, more restrictive data permissions or less review capacity.

A sensible scale decision starts with the incremental opportunity, not with the original project's success story.

## 2. Extend the fictional distribution company scenario

The original region uses a hybrid order-risk investigation workflow: deterministic data validation, bounded AI assistance and planner-controlled decisions.

For this exercise, assume the original region's required environment approvals, recovery rehearsals and operational sign-offs were subsequently completed and a bounded pilot was authorized. This is a new fictional assumption, not a retrospective claim that the local examples or the earlier no-go assessment established production readiness.

The original-region simulated benefits register shows useful operational outcomes:

| Evidence from the previous fictional case | Interpretation |
|---|---|
| Period 2: 66.67 hours of released capacity | Operational benefit accepted in the simulation |
| Period 2: +3.7 percentage points in correct dispositions | Quality improvement, subject to critical-case review |
| Period 2: +15 percentage points in service-window attainment | Service improvement |
| Period 2: INR 15,000 avoided paid overtime and INR 15,000 recurring AI expense | Net recurring cash impact is zero in the simulation |
| Period 3: 80 observed hours released, 60 attributed to AI | The comparator has changed; retain the attribution adjustment |
| Period 3: INR 9,000 provisional overtime claim | Not verified; cannot be reported as realised cash benefit |

These values are drawn from the preceding [worked benefits tracker](./resources/benefits-realisation/period-tracker-example.csv). They are not measured customer outcomes. Even in the fictional pilot, the original-region eight missed risks in Period 2 would need severity review; an aggregate quality gain is not proof that critical risks are acceptable.

Suppose the executive sponsor now proposes extending the solution to a second region.

| New-region factor | Expansion assumption |
|---|---|
| Eligible monthly volume | Base case 350, with uncertain demand |
| Existing manual workflow | Eleven active minutes per case following a separate process improvement |
| Integration | A new carrier adapter and local configuration are required |
| Recurring fixed expenditure | INR 16,000 per month |
| One-time incremental implementation expenditure | INR 60,000 |
| Operating boundary | Read-only evidence retrieval and planner review; no new external actions |
| Current expansion approval | Not granted |

The original region's setup spend is not an incremental cost of this new decision. I would not include it simply to make the programme's historical investment look recoverable. However, any avoidable future shared costs or capacity effects caused by expansion must be included.

The INR 60,000 represents new expenditure for the receiving region, not the original implementation cost. The recurring expense is also incremental in this exercise.

## 3. Evaluate the counterfactual before proposing expansion

The comparison is between the proposed expansion and the best credible alternative for the new region, not between the expansion and the original region's old baseline.

I would start with the improved manual workflow at eleven minutes per case. Using article #18's loaded labour rate of INR 600 per hour and its illustrative manual residual-loss assumptions, the reference economic cost is INR 122 per eligible case.

This is a planning assumption. The original-region quality and loss assumptions have not been measured in the receiving region; a real assessment would replace them with representative local evidence.

For the hybrid expansion, retain the earlier model usage and tool price assumptions, giving INR 3.75 per assisted case. Replace the fixed expense, setup cost and local workflow parameters. Allocate new setup expenditure over the same twelve-month planning horizon for economic comparison.

The resulting fixed monthly equivalent is INR 21,000: INR 16,000 recurring expense plus INR 5,000 of setup allocation.

The decision should also consider a simpler deterministic evidence-summary option and an agent-led option, where the business need justifies investigating them. I would not assume the hybrid design must be replicated unchanged simply because it worked elsewhere.

## 4. Model a range of plausible operating conditions

The following three scenarios vary demand, adoption, human effort and outcome rates together. They are constructed operating cases, not probabilities or confidence intervals.

All outcome rates are mutually exclusive proportions of all eligible cases, including non-adoption. The missed-risk, false-alert and unresolved-loss assumptions remain INR 500, INR 50 and INR 200 respectively. Labour effort includes review, correction and fallback.

| Expansion input | Pessimistic | Base | Optimistic |
|---|---:|---:|---:|
| Monthly eligible cases | 200 | 350 | 1,000 |
| Adoption | 50% | 75% | 85% |
| Active minutes per assisted case | 10.5 | 8 | 6.5 |
| Missed-risk rate | 1.5% | 1.0% | 0.8% |
| False-alert rate | 9% | 7% | 6% |
| Unresolved rate | 1% | 0.5% | 0% |
| Hypothetical displaced overtime hours per month | 0 | 8 | 30 |

The optimistic workload is not a demand commitment. It represents a case worth investigating, not a volume on which to authorize expenditure.

I deliberately model different outcome rates as operating conditions change. Assuming a higher adoption rate will automatically retain the pilot's quality would hide a major uncertainty.

### Calculated economic comparison

| Monthly economic cost (INR) | Pessimistic | Base | Optimistic |
|---|---:|---:|---:|
| Improved manual reference | 24,400.00 | 42,700.00 | 122,000.00 |
| Hybrid expansion | 45,675.00 | 55,934.38 | 102,937.50 |
| Advantage of hybrid versus manual | -21,275.00 | -13,234.38 | +19,062.50 |
| Sustained parity volume | None | 947 | 525 |

Positive advantage means lower modelled economic cost. Negative advantage means additional economic cost.

At base-case demand, the proposed expansion is approximately 31% more expensive than the improved manual workflow. The optimistic scenario supports a lower economic cost, but that result depends on achieving both higher demand and better assisted handling.

In the pessimistic scenario, the candidate's variable cost exceeds the baseline's variable cost. There is no sustained parity at larger volumes under those assumptions.

Each parity threshold applies to that scenario's fixed and variable coefficients. It is not a volume target that can be reached independently of adoption, review effort and outcome quality.

## 5. Reconcile the economic case with the cash case

An economic advantage is not automatically a budget saving. The previous benefits framework identifies B01 as released capacity and B04 as verified paid overtime displacement. They share a labour overlap group.

For this new-region proposal, assume an incremental overtime rate of INR 750 per hour. The following cash case uses hypothetical displaced hours within the modelled released capacity. No overtime reduction is verified for the new region.

| Cash forecast (INR) | Pessimistic | Base | Optimistic |
|---|---:|---:|---:|
| Gross monthly overtime expenditure avoided | 0 | 6,000.00 | 22,500.00 |
| Incremental recurring monthly AI expense | 16,375.00 | 16,984.38 | 19,187.50 |
| Net recurring monthly cash impact | -16,375.00 | -10,984.38 | +3,312.50 |
| Twelve-month cash impact after INR 60,000 setup | -256,500.00 | -191,812.50 | -20,250.00 |

The twelve-month calculation assumes stable monthly operating conditions, the entire setup amount paid within the horizon, and no separately evidenced commercial cash benefit. It excludes discounting, tax, ramp-up and residual value. It uses unrounded monthly amounts.

Even the optimistic case does not recover the setup cash payment within the twelve-month horizon under these assumptions. That is different from having a positive monthly economic advantage.

I would not reject an initiative solely because it does not generate positive short-term cash savings. Service quality, resilience or released capacity can justify additional expenditure if the organization explicitly values those outcomes and approves the funding.

However, I would not present such a decision as a cash-saving business case.

## 6. Find which engineering changes could change the recommendation

A scale review should identify the conditions under which the answer might change, not merely say that the current proposal is unattractive.

The following sensitivity cases modify the base scenario independently at 350 monthly eligible cases.

| Scenario | Monthly economic cost (INR) | Sustained parity volume |
|---|---:|---:|
| Base hybrid expansion | 55,934.38 | 947 |
| Assisted effort decreases from 8 to 7 minutes | 53,309.38 | 708 |
| Both token prices double | 56,406.88 | 1,008 |
| Recurring fixed expense falls from 16,000 to 8,000 | 47,934.38 | 586 |
| Proposed deterministic redesign | 43,362.50 | 394 |

The deterministic redesign is a new, untested candidate, not a proven alternative. Its illustrative assumptions are 75% adoption, nine assisted minutes, no model calls, INR 1 of variable tool expense per assisted case, INR 5,000 recurring fixed expense and INR 12,000 setup over twelve months. Its outcome rates are 1.2% missed risk, 8% false alert and 0.5% unresolved.

It would need to be evaluated against the same required business outcomes and controls. A cheaper solution is not automatically an adequate solution.

At 350 cases, the base hybrid variable saving against manual can support only about INR 7,766 of total fixed monthly equivalent cost. The proposed expansion requires INR 21,000.

This gives the engineering team a concrete question: can integration, support and operating design be changed enough to close that gap without weakening quality or authority boundaries?

A more effective redesign may be a fixed evidence summary that removes model usage and simplifies support. It still costs INR 662.50 more than manual at base demand in this illustration. I would validate its usefulness and cost before requesting funding.

The agent-led option from article #18 was more expensive than hybrid under that article's assumptions. I would not import its original cost function as a new-region forecast. Greater autonomy should be separately justified by a distinct outcome and evaluated with local cost and quality evidence.

## 7. Treat mandatory gates as non-compensatory

Economic analysis determines whether an acceptable option is worth funding. It cannot turn an unacceptable option into an acceptable one.

For the proposed second region, I would establish an expansion-specific gate record before authorizing live use.

| Mandatory gate | Required evidence | Fictional status |
|---|---|---|
| Local data and identity approval | Approved data use, scoped identities and resource-level enforcement | Open |
| Integration contract | Provider-approved mapping, error and freshness behaviour tested in an approved environment | Open |
| Critical quality and uncertainty | Representative local evaluation; every pre-agreed mandatory critical check passes | Open |
| Authority and prohibited actions | Independent access and configuration review; no unauthorized write or communication capability | Open |
| Operational recovery | Disable path, manual fallback and rollback rehearsal with pending case handling | Open |
| Review capacity and support | Named owners, workload and escalation rehearsal | Open |
| Funding and benefits ownership | Accountable sponsor accepts costs, intended outcome and measurement plan | Open |

Open means that evidence has not been supplied for this new scope. It does not mean that a control violation was observed. A prior-region pass cannot close an open new-region gate.

A single confirmed mandatory control failure requires a hold on the affected release and appropriate incident or remediation action. A composite readiness score must not offset it. The scope of evidence and minimum acceptance criteria should be agreed before evaluation; finite tests do not establish absolute safety.

For the original region, continued operation remains subject to its own accepted controls and service ownership. Any serious adverse finding there would require a separate response, regardless of the expansion decision.

## 8. Use a scale, redesign, pause or stop framework

I would make the decision explicit rather than leave a successful pilot in a permanent state of anticipated expansion.

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Proposed new deployment scope"] --> B{"Evidence and mandatory<br/>gates satisfied?"}
    B -->|No| C["Hold live expansion"]
    C --> D{"Credible remediation or<br/>evidence plan?"}
    D -->|Yes| E["Pause or redesign"]
    D -->|No| F["Stop proposed rollout"]
    B -->|Yes| G{"Incremental value justifies<br/>cost and risk?"}
    G -->|Yes| H["Authorize bounded scale<br/>with monitoring"]
    G -->|No| I{"Alternative design<br/>worth evaluating?"}
    I -->|Yes| E
    I -->|Uncertainty resolvable| J["Time-box evidence review"]
    I -->|No| F
    J --> A
    E --> A
```

This is a proposed decision framework, not a universal standard.

| Decision | When I would use it | What must happen next |
|---|---|---|
| Scale | Mandatory gates are satisfied and additional value is justified | Approve a specific scope, cost, monitoring and stop conditions |
| Redesign | A valuable outcome is plausible, but the current architecture or operating model is too expensive or unsuitable | Evaluate a bounded alternative without bypassing existing release controls |
| Pause | A material dependency, demand uncertainty or evidence gap is resolvable | Assign an owner, evidence requirement, review deadline and expiry |
| Stop | The need is absent, residual risks are unacceptable, or no credible viable option exists | Close the proposed work, manage obligations and preserve permitted reusable learning |

A redesign decision can coexist with a pause on rollout. Stopping expansion does not automatically require withdrawing a separately justified, authorized pilot.

For the fictional second region, my decision would be **REDESIGN, with live expansion paused**. I would not authorize the INR 60,000 setup investment for the current hybrid rollout. I would investigate a smaller deterministic alternative and establish representative demand, costs and operational evidence before reconsidering.

## 9. Write the executive decision memorandum

An executive decision should be reviewable without requiring everyone to inspect the underlying Python code.

I would prepare a concise memorandum with the decision requested, alternative options, assumptions, outcomes, evidence gaps, accountable owners and decision expiry.

The [worked executive decision memorandum](./resources/scale-decision/executive-decision-memo.md) records the recommendation and the conditions for reopening it. It preserves the original-region benefits evidence separately from the forecast for the new region.

The critical distinction is between recommending additional investigation and approving additional deployment. The fictional memorandum proposes a limited offline evaluation, not an authorization to access live data or commit implementation funds.

If the owners determine that sufficient demand or a defensible service-value case cannot be established within the agreed time-box, I would close the expansion proposal rather than let it consume indefinite delivery capacity.

## 10. Reproduce the economics using existing repository components

The [scenario comparison script](./resources/scale-decision/compare_expansion.py) imports the existing economics calculator and scenario file from article #18 without copying or modifying them.

From the repository root:

```bash
python resources/scale-decision/compare_expansion.py
```

The script replaces the original assumptions with explicit second-region scenario inputs, calculates economic and cash forecasts, and checks that assumed displaced overtime does not exceed modelled released capacity. It also runs the independent base-case sensitivity variations.

I executed the script locally with Python 3.13.5 using the published economics.py and scenarios.json contents. The two source hashes matched the files on main. The scenario output and hashes are recorded in the [resource guide](./resources/scale-decision/README.md).

The script is a reproducibility aid, not an automated investment approval engine. The economic model retains article #18's linear-cost limitations. No scenario probability, provider pricing, operational capacity study or customer financial evidence has been validated. No new automated test suite or CI run was performed for this decision example.

For benefits evidence, reuse the [benefits register and period review templates](./resources/benefits-realisation/README.md) from article #19. The new-region forecasts must receive separate benefit identifiers or scope-aware definitions, owners and observation periods. Do not record the new forecasts as observed or verified outcomes.

## My perspective

I believe a mature AI transformation function should be as willing to stop an unattractive expansion as it is to champion a promising initiative.

A pilot is not a sunk-cost argument for rollout. It is a source of learning that should improve the next decision.

For a Forward Deployed Engineer, this means making integration effort, operating constraints and realistic alternatives visible. For an engineering leader, it means challenging complexity when a simpler approach can meet the outcome. For a transformation leader, it means ensuring that investment decisions are grounded in evidence and explicit accountability.

Sometimes the right next step is to scale. Sometimes it is to redesign, pause or stop.

I would measure success not by how many AI pilots become enterprise deployments, but by whether the organization consistently directs its resources towards outcomes worth achieving.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [How to Measure the Business Value of Agentic AI Beyond FTE Savings](./measure-agentic-ai-business-value.md)
- [The Economics of an AI Agent: From Token Costs to Break-even](./ai-agent-economics.md)
- [How to Build an AI Benefits Realisation Framework](./ai-benefits-realisation-framework.md)
- [How a Forward Deployed Engineer Takes an AI Prototype to an Enterprise Pilot](./fde-prototype-to-enterprise-pilot.md)
- [Scale decision resources](./resources/scale-decision/README.md)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*All business circumstances, costs, quality assumptions, approvals and executive decisions in this article are fictional. The scenario calculations were executed locally; no actual pilot, expansion, benefits verification, funding decision or forecast accuracy is claimed.*

[Back to the repository](./README.md)
