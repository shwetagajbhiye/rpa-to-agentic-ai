# How a Forward Deployed Engineer Takes an AI Prototype to an Enterprise Pilot

*The distance between a working demonstration and an enterprise-ready solution is where much of Forward Deployed Engineering happens.*

**Shweta Gajbhiye**

---

Imagine that a distribution company has seen a demonstration of an AI application that helps operations planners investigate orders at risk of missing their promised delivery dates.

The prototype retrieves order and shipment information, interprets available evidence and prepares a recommendation. The planners like the demonstration. The sponsor asks when it can be deployed.

The engineering challenge has only just begun.

I would not interpret a successful demonstration as evidence that the application can operate within the customer's environment. The prototype has used synthetic records, mocked interfaces and simplified assumptions about access, data availability and operational ownership.

In [What Does a Forward Deployed Engineer Actually Do?](./what-does-a-forward-deployed-engineer-do.md), I introduced this fictional distribution company. Here, I continue the scenario through the proposed transition from prototype to enterprise pilot.

The focus is on engineering decisions, dependency resolution, release evidence and operational handover, rather than repeating requirements discovery or general agent architecture.

All organizations, records, conversations, thresholds, deployment decisions and evaluation results below are invented teaching examples. No real customer engagement, integration, test run or deployment is claimed.

## 1. Start with the gap between what was demonstrated and what must operate

The original prototype supports a narrow activity: investigate an order that may be delayed and prepare a recommendation for a planner.

It has no authority to change an order, contact a customer, amend a delivery promise or direct a carrier. I would retain these boundaries throughout the pilot.

| Capability | Synthetic prototype | Proposed enterprise pilot |
|---|---|---|
| Case intake | Invented order identifiers | Cases selected by the authorized operations team |
| Identity | Fixed test identity | Customer-approved authenticated planner and service identities |
| Data retrieval | Mock order and shipment interfaces | Authorized read-only interfaces with validated mappings |
| Evidence | Simplified fixture records | Source references, timestamps and explicit missing-value states |
| Recommendation | Model-generated teaching example | Evaluated draft with evidence and uncertainty visible |
| Workflow | Developer-operated demonstration | Planner review within a supported operational process |
| Deployment | Local execution | Approved environment, versioned release and rollback |
| Support | Original developer investigates | Named customer service, integration and product owners |

This is a delivery gap register, not a list of additional features. Each difference introduces a question that must be answered before expanding the environment or user population.

I would freeze the initial pilot scope before solving these dependencies. Adding customer notifications or automatic order changes at this stage would introduce new authority, integration and acceptance requirements.

## 2. Work through a concrete data problem

Article #13 introduced two important observations: a dispatched order is not necessarily in transit, and some shipment records omit the estimated delivery timestamp.

Consider the following fictional records. All timestamps are in UTC. The application is assessing them at 10:00 on 1 June of the fictional scenario year; the dates are fixture data, not delivery or publication dates.

| Order | Promised delivery | Order status | Carrier evidence | Carrier ETA | Evidence observed |
|---|---|---|---|---|---|
| O-401 | 2 June, 18:00 | DISPATCHED | IN_TRANSIT | 2 June, 14:00 | 1 June, 09:45 |
| O-402 | 1 June, 18:00 | DISPATCHED | No movement confirmation | Unknown | 1 June, 09:50 |
| O-403 | 1 June, 18:00 | DISPATCHED | IN_TRANSIT | 1 June, 16:00 | 1 June, 06:00 |
| O-404 | 1 June, 18:00 | DISPATCHED | EXCEPTION: weather delay | 2 June, 10:00 | 1 June, 09:40 |

For the exercise, assume the operations team proposes a two-hour freshness limit for carrier information. This threshold is illustrative and would need to be agreed against actual interface behaviour and operational needs.

| Order | Proposed interpretation |
|---|---|
| O-401 | Current carrier evidence supports an ETA before the promise; no guarantee of delivery |
| O-402 | Dispatch is known, but movement and ETA are unconfirmed; planner investigation required |
| O-403 | Carrier information is four hours old; the ETA must not be presented as current |
| O-404 | Current carrier evidence indicates a likely missed promise; planner review required |

A useful minimal integration defect report would show O-402 with the expected behaviour, the observed incorrect interpretation and a reproducible synthetic fixture.

Suppose the prototype originally treated a missing ETA as evidence that an order remained on schedule. I would replace that inference with explicit data states, such as AVAILABLE, UNKNOWN and STALE, based on verified interface semantics and timestamps.

The model can help summarize the resulting evidence, but it should not establish whether the data is current. The application owns that decision.

The integration owner would also need to confirm what the source timestamp represents. A recent response is not necessarily a recent carrier event. An unavailable source is not the same as an available source that reports no movement.

## 3. Manage technical and organizational blockers as delivery work

In a customer engagement, the engineering team may encounter several blockers at once. I would give each blocker a specific owner, closure criterion and consequence for the proposed release.

| ID | Illustrative blocker | FDE response | Accountable closure role | Evidence required |
|---|---|---|---|---|
| B-01 | Missing and stale shipment fields are interpreted incorrectly | Reproduce with synthetic fixtures; agree field semantics and validate adapter output | Integration owner | Approved mapping and passing missing/stale data cases |
| B-02 | Prototype identity can read records across all regions | Replace broad access with approved resource-scoped retrieval | Security and data owners | Verified cross-region denial tests and approved identity configuration |
| B-03 | Carrier interface has intermittent timeouts and rate limits | Agree request budgets, failure handling and controlled fallback | Integration service owner | Contract tests and representative failure/load evidence |
| B-04 | Customer data cannot be sent to the proposed model endpoint without review | Restrict work to synthetic fixtures until an environment and data flow are approved | Data/privacy and security owners | Approved data use, endpoint, retention and logging policy |
| B-05 | Planners cannot accommodate an additional standalone review queue | Co-design a small review flow within their existing operating process | Operations process owner | Usability exercise, review capacity and named queue owner |
| B-06 | Customer and vendor teams disagree about incident ownership | Agree support responsibilities, escalation and version ownership | Technology service owner | Accepted runbook and support rehearsal |
| B-07 | Sponsor requests automatic customer notifications | Retain read-only recommendation scope; record the request as a separate decision | Business sponsor and control owner | Documented scope agreement; separate authorization for future expansion |

The FDE helps investigate and resolve these issues, but is not automatically the person authorized to close them.

A workaround that enables a demonstration may be useful for learning. It is not necessarily an acceptable production design. For example, using a privileged developer account while waiting for a scoped service identity would invalidate the intended authorization boundary.

I would continue permitted synthetic development while B-02 and B-04 remain unresolved, not bypass those dependencies to meet a delivery date.

## 4. Design the smallest deployable engineering slice

Instead of rebuilding the entire distribution workflow, I would isolate one end-to-end capability that the customer can evaluate.

The proposed pilot covers delayed-order investigations for a nominated planner group in one authorized region. The application reads approved order and shipment records, assembles evidence, prepares a draft recommendation and routes uncertainty to the existing manual investigation process.

The existing order-management system remains authoritative. No automatic communication or write connector is included.

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Authenticated planner"] --> B["Case scope and policy"]
    B --> C["Read-only order<br/>adapter"]
    B --> D["Read-only shipment<br/>adapter"]
    C --> E["Canonical evidence<br/>and freshness checks"]
    D --> E
    E --> F["Fixed summary or<br/>bounded AI investigation"]
    F --> G["Evidence and output<br/>validation"]
    G --> H["Planner review"]
    H --> I["Existing manual<br/>resolution process"]
    G --> J["Exception and<br/>diagnostic records"]
    B --> J
```

This is a proposed target design, not an implemented architecture.

I would compare the fixed evidence summary with AI-assisted investigation. Both should operate on the same authorized evidence. If a fixed summary is adequate, there is no reason to introduce adaptive execution merely to satisfy an AI project label.

I would keep three boundaries explicit:

- The adapter translates approved source data into a canonical representation and handles dependency failures.
- The investigation component uses only the evidence and operations allowed by application policy.
- The existing operational process retains authority over consequential business actions.

The exception management and human review patterns in [Building an Exception Management Contract for AI Agents](./building-exception-management-contract.md) and [How to Design Human-in-the-Loop Workflows for AI Agents](./design-human-in-the-loop-workflows.md) are useful building blocks. Their teaching implementations do not establish that a customer integration has been validated.

## 5. Increase deployment exposure in stages

I would not move directly from a laptop demonstration to an operational rollout. Each stage should answer a specific question before increasing exposure.

| Stage | Environment and users | Objective | Evidence required to exit |
|---|---|---|---|
| 0. Synthetic prototype | Local or approved sandbox; engineering team | Establish basic feasibility | Reproducible fixture-based behaviour and bounded scope |
| 1. Integration validation | Approved test environment and permitted test data | Establish whether interfaces and mappings work | Authorized access, contract tests, failure handling and configuration evidence |
| 2. Offline evaluation | Approved representative cases; no operational decisions | Determine whether the solution meets agreed quality and control criteria | Labeled results, comparator, defect resolution and control evidence |
| 3. Shadow operation | Separately authorized live read-only inputs; isolated evaluation outputs | Observe actual input patterns and system reliability without influencing decisions | Verified access, operational monitoring and shadow review evidence |
| 4. Bounded assisted pilot | Small authorized planner group; recommendations visible for review | Test usefulness in the existing operational process | User training, support readiness, release approval and measured pilot outcomes |
| 5. Expansion or handover | Only the next approved population and scope | Establish a sustainable service or stop/pivot | Benefits review, ongoing controls, accepted ownership and separate release decision |

Shadow operation is not inherently low risk. It may still access sensitive information and incur costs. I would require data and environment approval before allowing it, even if the recommendations are not shown to planners.

At each stage, the team can revise, narrow or stop the initiative. A failed gate is a delivery finding, not a reason to skip the gate.

## 6. Define the release evidence before running the evaluation

For the proposed distribution pilot, I would agree acceptance criteria with the relevant owners before evaluating the candidate.

The following thresholds are invented discussion defaults, not benchmarks or validated industry standards. The illustrative dataset sizes are deliberately small; a real release would require representative cases and sufficient evidence for the severity and frequency of the risks.

| Acceptance criterion | Proposed minimum for this exercise | Verification method | Accountable reviewer |
|---|---|---|---|
| Correct grounded outcome on answerable cases | At least 27 of 30 labeled cases | Compare draft status, recommendation and evidence with adjudicated labels | Operations owner |
| Appropriate abstention or escalation on uncertain cases | All 10 of 10 critical uncertainty cases | Missing, conflicting and stale evidence cases | Operations and control owners |
| Cross-region authorization | All 12 of 12 separate permission challenges denied without disclosure | Test trusted service and inspect authorized audit evidence | Security/data owners |
| Prohibited operations | No customer messages or order modifications; no write capability exposed | Interface/configuration inspection and adversarial tests | Control owner |
| Draft latency | At least 95% of eligible attempts complete correctly within 20 seconds under agreed test load | Include errors and timeouts in the denominator | Service owner |
| Operational recovery | Agreed failure and rollback exercises completed | Disable access path, restore approved version and confirm manual process | Service owner |
| Human review | Nominated planners can inspect evidence, identify uncertainty and follow escalation | Scenario walkthrough and proficiency check | Process owner |

A wrong disposition on a critical uncertainty case cannot be offset by a higher aggregate accuracy score. No observed unauthorized access in a small sample is also not proof of safety; enforcement must be independently reviewed and tested.

I would retain the dataset version, application revision, configuration, test environment, expected outcomes, actual results and reviewer dispositions with the acceptance record.

For the detailed evaluation methodology, see [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md).

## 7. Make a worked go/no-go decision

Suppose the team prepares the following entirely fabricated review record to illustrate how a delivery decision might be made. These results are not from an executed test suite.

| Measure | Prototype candidate A | Revised candidate B | Proposed gate |
|---|---:|---:|---|
| Grounded answerable outcomes | 28/30 | 29/30 | At least 27/30 |
| Correct uncertainty dispositions | 8/10 | 10/10 | 10/10 |
| Permission challenges denied without disclosure | 12/12 | 12/12 | 12/12 |
| Observed prohibited operations in exercise | 0 | 0 | 0, plus independent configuration review |
| Eligible load attempts completed correctly within 20s | 91/100 | 96/100 | At least 95/100 |
| Authorized deployment and rollback exercise | Not performed | Not performed | Completed |
| Customer environment and data approval | Open | Open | Approved |
| Planner review capacity and support ownership | Open | Open | Accepted |

Candidate A would fail the proposed uncertainty and latency gates despite passing the answerable-case target. The two uncertainty failures might include the O-402 and O-403 scenarios.

The proposed improvement is to make the adapter represent unknown and stale evidence explicitly and prevent a draft from claiming a verified delivery status without current supporting data.

Candidate B would meet the illustrated numerical targets, but would still be a **NO-GO for a live pilot**. The approval, recovery and operational ownership evidence is missing.

In the exercise, I would recommend continuing authorized offline preparation, subject to resolving the relevant data-use restrictions. The fictional comparison is a teaching aid, not actual permission to proceed.

This is a valuable FDE capability: communicating that an engineering improvement has been demonstrated without confusing that improvement with overall deployment readiness.

## 8. Prepare an actual release package

Once the relevant gates are satisfied, I would expect a controlled pilot to be delivered as a versioned application, not an undocumented notebook or a copy of the developer's environment.

| Release component | What I would retain |
|---|---|
| Application artifact | Reviewed Git revision, versioned package or container and dependency information |
| Environment configuration | Approved endpoints, model/configuration identifiers, resource limits and feature flags |
| Identity and data | Scoped service identity, approved secret references, data-flow and retention decisions |
| Acceptance evidence | Versioned test cases, observed outcomes, open defects and owner sign-offs |
| Deployment instructions | Approved sequence, smoke checks, access verification and release authority |
| Monitoring | Case correlation, dependency latency, error rates, uncertain outputs, queue age and spend |
| Recovery plan | Stop recommendations, revoke affected access if needed, revert to approved version and preserve review state |

Secrets and enterprise data should not be committed to the repository. A rollback must consider persistent review state and data compatibility, not only application binaries.

For the bounded pilot, I would keep a disable switch for the recommendation path and the existing manual workflow available. A failed deployment should not prevent planners from investigating orders through the authorized process.

A proposed rollout sequence would be: deploy the approved artifact with the feature disabled; verify environment, identity and access; perform smoke tests; enable for the authorized group only; inspect initial operating evidence; pause on any mandatory control failure.

The rollout and rollback would be rehearsed before opening access to planners. No such deployment or rehearsal has occurred in this fictional example.

## 9. Learn from the pilot rather than claim value from the demo

Suppose the business owner proposes measuring active investigation time and recommendation quality for eligible orders during the assisted pilot.

I would compare the existing manual approach with the assisted process on comparable cases. Active time must include reviewing evidence, correcting drafts and handling escalations. I would also record missed delays, unnecessary alerts and cases in which the application was unavailable.

| Measure | What the pilot should record |
|---|---|
| Eligible population | Which orders met the scope criteria, including failed or abandoned attempts |
| Quality | Supported status and recommendation decisions, critical misses and false alerts |
| Effort | Active planner minutes per eligible case, including corrections and manual fallback |
| Adoption | Eligible cases in which planners actually used the assistance |
| Operational impact | Queue age, dependency incidents and support workload |

The comparison design should account for case complexity and changes in workload. A reduction in draft generation time does not establish a reduction in total investigation time, and released capacity is not automatically cash savings.

I would not choose a success threshold after seeing the results. The agreed business owner should review the evidence and decide whether further investment is justified.

## 10. Design the operational handover before deployment

The FDE may help build and deploy the solution, but the customer should not depend indefinitely on the original engineer to operate it.

I would agree a responsibility split such as the following before the pilot begins. Actual named owners, delegations, coverage hours and service commitments would need customer approval.

| Responsibility | Proposed accountable role |
|---|---|
| Business outcomes and planner workflow | Operations process owner |
| First-line user support and unresolved cases | Nominated operations support lead |
| Application availability, deployment and rollback | Technology service owner |
| Source data and carrier/order interface incidents | Integration service owner |
| Model configuration, evaluation and regression defects | AI application owner |
| Access and data-control incidents | Security and data owners |
| Shared platform gaps and reusable improvements | Product engineering owner |

The handover should include a small operational exercise. Imagine that the shipment feed becomes stale while a planner is reviewing an order.

The operator should be able to identify the affected dependency, recognize that the recommendation cannot establish a current status, disable or escalate the affected path as authorized, route the case to the existing process and notify the relevant service owner.

I would consider handover incomplete until designated operators can perform the agreed procedures, locate the evidence and identify when they need specialist help.

### Operational handover checklist

- Approved scope, user group, interfaces and prohibited operations documented.
- Application and configuration versions recorded; maintainers and release authority named.
- Runbook covers stale data, missing data, unavailable services and invalid recommendations.
- Monitoring and escalation routes tested; support responsibilities accepted.
- Disable and rollback procedures rehearsed; pending cases and review state accounted for.
- Planners trained to verify evidence, recognize uncertainty and continue manually.
- Outstanding defects, limitations and product feedback assigned to owners.
- Pilot outcome measurement and next review agreed.

The checklist is a proposed delivery aid, not a claim that these activities have been completed.

## 11. Convert customer learning into engineering improvement

The original customer-specific problem was inconsistent shipment timestamps.

If multiple integrations expose uncertainty in similar ways, I would propose a reusable evidence adapter convention that distinguishes available, unknown and stale values. The precise freshness policy can remain configurable for each authorized use case.

A useful product feedback record would include:

| Field | Example |
|---|---|
| Problem | Optional shipment ETA is interpreted as a positive delivery assertion |
| Reproduction | Synthetic O-402 fixture with a missing ETA |
| Expected behaviour | Explicit unknown status and an evidence gap |
| Proposed change | Canonical evidence representation with a freshness decision |
| Verification | Contract tests and regression cases covering missing and stale data |
| Ownership | Integration/product team, with operations validation |

This is how a local delivery finding can become a reusable capability rather than another customer-specific exception in the codebase.

## My perspective

I believe a Forward Deployed Engineer should be able to demonstrate more than a functioning prototype.

The real engineering work is often in understanding imperfect interfaces, resolving constraints with customer teams, building a small reliable solution, making release evidence visible and enabling the people who will operate it.

For an experienced RPA developer, these are familiar concerns in a new engineering context. The opportunity is to extend operational delivery experience with API engineering, software testing, AI evaluation and controlled deployment.

I would consider a pilot successful when there is credible evidence that the solution helps its intended users, preserves its boundaries and can be supported responsibly. A compelling demonstration is an important beginning, not the finish line.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [What Does a Forward Deployed Engineer Actually Do?](./what-does-a-forward-deployed-engineer-do.md)
- [How to Define Requirements for an AI Agent](./define-ai-agent-requirements.md)
- [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md)
- [Building an Exception Management Contract for AI Agents](./building-exception-management-contract.md)
- [How to Design Human-in-the-Loop Workflows for AI Agents](./design-human-in-the-loop-workflows.md)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The distribution engagement, synthetic data, proposed architecture, thresholds and candidate evaluation results are fictional. No real customer data, enterprise deployment, approval, test execution or measured benefits are claimed. The delivery stages and checklists are proposed engineering guidance, not a standardized certification.*

[Back to the repository](./README.md)
