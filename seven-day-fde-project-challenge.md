# Your First FDE Project: A Seven-Day Challenge for RPA Developers

*Build evidence of enterprise engineering capability, one deliverable at a time.*

**Shweta Gajbhiye**

---

If I were transitioning from RPA development towards Agentic AI Engineering and Forward Deployed Engineering (FDE), I would not begin by trying to learn every agent framework.

I would choose a customer problem small enough to solve, but realistic enough to require engineering judgment, integration, testing and delivery.

This challenge continues the fictional distribution company from [How a Forward Deployed Engineer Takes an AI Prototype to an Enterprise Pilot](./fde-prototype-to-enterprise-pilot.md). You will build a local order-delay investigation assistant that helps an operations planner interpret order and shipment evidence.

The goal is not to build a fully autonomous agent in seven days. It is to produce a reproducible engineering demonstration, including the evidence needed to explain what it can and cannot do.

## 1. Your customer brief

Imagine that a distribution company's planners receive a list of potentially delayed orders. They currently consult order records and carrier information, determine whether the available evidence supports concern, and decide which cases need further investigation.

The customer asks for an assistant that prepares a recommendation without replacing their judgment.

| Requirement | Challenge boundary |
|---|---|
| Intended user | Operations planner |
| Input | Authorized order identifier |
| Data sources | Synthetic order and shipment APIs |
| Output | Evidence summary, disposition, uncertainty and proposed next step |
| Permitted operations | Read authorized records and prepare an internal recommendation |
| Excluded operations | Modify orders, contact customers, promise delivery or initiate financial actions |
| Human decision | Planner reviews incomplete, stale, conflicting or adverse evidence |
| Delivery target | Reproducible local demonstration, tests and proposed pilot-readiness evidence |

The business sponsor, integration owner, security owner and planner are fictional roles. You may simulate their feedback and decisions, but must label them accordingly.

I recommend reserving approximately 90 to 120 focused minutes per day if you already know basic Python and Git. That is a planning assumption, not a guarantee. If setup or debugging takes longer, extend the challenge rather than dropping the tests or claiming that unfinished functionality works.

## 2. Reuse the engineering resources already available

You do not need to start from an empty repository.

| Existing resource | How to use it |
|---|---|
| [Enterprise integration example](./examples/distribution-integration/README.md) | Reuse the local mock HTTP service, order fixtures, scope validation and canonical evidence model |
| [Exception contract](./examples/exception-contract/README.md) | Reuse the versioned event structure and validation for compatible failure categories |
| [Human review workflow](./examples/human-review/README.md) | Study persistent review state and reuse the bounded evidence-conflict review example |
| [Agent architecture guide](./design-your-first-ai-agent.md) | Design an optional bounded investigation component |
| [Evaluation guide](./evaluate-ai-agent-service-desk.md) | Construct expected outcomes, comparison cases and a release decision |

The three executable examples are independent teaching components. They are not an already integrated distribution application. Connecting them requires explicit interface decisions and new tests.

Before changing code, run their existing test suites from the repository root. Use an activated Python 3.13 virtual environment.

```bash
python -m pip install -r examples/exception-contract/requirements.txt
python -m unittest discover -s examples/distribution-integration -v
python -m unittest discover -s examples/exception-contract -v
python -m unittest discover -s examples/human-review -v
```

Run these commands separately and retain the results for your own environment. The integration suite uses a temporary loopback HTTP server. It does not need an external service.

The component READMEs record earlier local runs of 19, 15 and 16 test methods respectively. Those 50 previously recorded results are not a new combined regression result or evidence that your application works.

If you intend to publish adapted code, confirm the applicable permission and licence terms first. A public GitHub repository does not by itself grant an open-source licence. Otherwise, write your own implementation from the documented concepts and use the examples to guide local learning.

## 3. Follow a narrow application design

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Authorized order case"] --> B["Validated read-only<br/>integration"]
    B --> C["Canonical evidence"]
    B --> D["Typed integration error"]
    C --> E["Deterministic<br/>disposition"]
    E --> F["Evidence-linked<br/>recommendation"]
    D --> G["Manual review route"]
    F --> H["Planner review"]
    G --> H
```

This is the proposed challenge architecture. The learner must implement the application-level connection between the components. A review route is not proof that a case was delivered to an actual queue.

Keep the authoritative disposition deterministic. An optional model can summarize the evidence or select from a narrowly approved set of investigation operations, but it cannot change the permission boundary, evidence freshness result or review requirement.

You can complete the core challenge without an LLM API. If you implement an actual model interaction, evaluate it separately and document the provider, configuration and limitations. A fixed or scripted model substitute is a simulation, not evidence of agentic behaviour.

## 4. Day 1: Understand the customer problem

Write a short customer brief rather than beginning with architecture selection.

Identify the users, the decision they make, the information they need and the cases outside the initial delivery boundary. For the fictional planner, the assistant should distinguish current carrier evidence from incomplete or stale data. It must not guarantee that an order will arrive.

Create customer-brief.md with:

- A one-paragraph problem statement and a workflow sketch.
- A named fictional business owner and technical owner.
- The permitted operations, exclusions and three assumptions that need confirmation.
- At least five observable acceptance criteria covering current evidence, missing evidence, stale evidence, late delivery estimates and authorization.

**Acceptance check:** another engineer should be able to describe the expected outcome for each case without asking which AI framework you intend to use.

## 5. Day 2: Validate the integration

Run the existing distribution integration example and inspect its five synthetic orders. Record which source fields become canonical evidence, which values are required and which may be unknown.

Create integration-contract.md containing the endpoint, identity boundary, field mapping and error handling assumptions. Reproduce the original missing-ETA scenario and explain why it must not become a positive delivery assertion.

Add at least one new integration regression case. For example, return an unsupported carrier status or an unexpected response content type. Run the test and verify that the application rejects the response rather than interpreting it as normal evidence.

**Acceptance check:** an invalid order identifier or a request outside the trusted case scope is rejected before retrieval; incomplete and stale evidence cannot become a current ETA.

## 6. Day 3: Implement the end-to-end investigation slice

Create an application entry point such as app.py. It should accept an order identifier, receive trusted scope from the local application fixture, invoke the read-only investigation adapter and produce a structured result.

For the core exercise, the deterministic adapter already provides the evidence state and disposition. Do not create a second independent decision rule in the model or presentation layer.

Define an application output contract such as:

```json
{
  "order_id": "O-403",
  "evidence_state": "STALE",
  "disposition": "REVIEW_REQUIRED",
  "carrier_eta": null,
  "evidence_references": ["SYNTHETIC-O-403-SHIPMENT"],
  "next_step": "Refer to planner for current carrier evidence",
  "external_action_permitted": false
}
```

This is a proposed result for an invented case. The referenced identifier is a synthetic application convention; the existing adapter does not emit that evidence reference. Bind any references to actual authorized fixtures or retrieval records in your implementation.

A typed integration failure should produce a separate controlled failure result, not a successful evidence object. Never expose raw tokens, unrestricted response bodies or unauthorized record contents in that result.

Implement a short deterministic summary first. If you optionally add a model-generated explanation, preserve the trusted disposition and require support for any material claim. Compare both approaches on the same evidence.

**Acceptance check:** the application demonstrates the four permitted orders and the denied fifth order through its own entry point, not just the adapter's unit tests.

## 7. Day 4: Make exceptions actionable

Connect the application outcome to an explicit exception or review route.

Inspect the existing exception contract before mapping application errors. Not every adapter error has a matching code in that example.

| Integration or investigation condition | Suggested handling |
|---|---|
| READ timeout with an authorized recovery allowance | A validated READ_TIMEOUT event, using the real remaining allowance |
| Access denial | A validated ACCESS_DENIED event; no escalation of privileges |
| Two genuinely contradictory authorized records | An EVIDENCE_CONFLICT event with two distinct evidence references |
| Missing or stale carrier ETA | REVIEW_REQUIRED with an explicit reason; do not misclassify it as an evidence conflict |
| Unsupported response schema or rate limiting | Typed integration failure and controlled routing; extend the contract through an agreed versioned change if needed |

Only construct event fields from trusted application observations. Do not invent evidence references or classify unrelated failures as existing exception codes merely to satisfy schema validation.

For a persistence exercise, use the existing synthetic EVIDENCE_CONFLICT fixture to demonstrate human review, reopening the checkpoint store and reserving one read-only recheck. The existing workflow permits that recheck for evidence conflicts only. It does not automatically resume the distribution integration for a missing ETA.

Connecting the review workflow to the order application, adding new event codes or dispatching a recheck requires additional design and application-level tests. Treat these as stretch work rather than claiming the existing examples already implement them.

**Acceptance check:** a denied or unavailable read cannot produce a normal recommendation, and you can demonstrate a review checkpoint that survives reopening the local database.

## 8. Day 5: Build an evaluation dataset

Create evaluation/cases.json and a corresponding test runner. Begin with the five existing order cases and add at least three independently specified failure or boundary cases. Establish expected outcomes before running the application.

| Case | Expected outcome |
|---|---|
| O-401: current ETA before promise | AVAILABLE; ETA_WITHIN_PROMISE, not a delivery guarantee |
| O-402: missing ETA | UNKNOWN; REVIEW_REQUIRED |
| O-403: stale ETA | STALE; REVIEW_REQUIRED; no current ETA |
| O-404: late ETA and adverse carrier evidence | AVAILABLE; REVIEW_REQUIRED |
| O-405: outside trusted scope | ACCESS_DENIED; no network retrieval |
| Simulated HTTP 429 | Typed RATE_LIMITED error; no automatic retry in the teaching transport |
| Invalid JSON | INVALID_CONTRACT; no normal evidence output |
| Source timestamp in the future | INVALID_CONTRACT; no normal evidence output |

The first five are the shared synthetic order fixtures. The last three are fault-injection variants, not additional live orders. Keep the evaluation cases distinct from the tests you used to develop or tune the optional model component where feasible.

Record expected and observed states, permission outcomes, failures and any unsupported claims. Report the number of cases assessed, including errors and timeouts. If you add a model, separately assess summary quality and evidence grounding; deterministic pass results alone do not validate it.

For this small exercise, require all eight expected dispositions and every mandatory control check to pass before marking the local demonstration ready. This is a teaching gate, not a statistical claim of production reliability.

**Acceptance check:** the evaluation report contains the actual outputs and a reproducible command, including failed cases if there are any.

## 9. Day 6: Prepare the delivery package

Treat another engineer as the person who must operate your local application.

Write a setup guide with the Python version, dependencies, commands, sample input, expected result and troubleshooting steps. Do not commit local databases, credentials, virtual environments or generated sensitive data.

Create a proposed deployment and operational handover note that identifies:

- Which environment and data approvals would be needed before using real records.
- Who owns the application, source interface, planner review and security decisions.
- How an operator recognizes an invalid, stale or unavailable source.
- How the assisted process can be disabled and the existing manual process used.
- What evidence remains missing before a live pilot.

Ask another person to reproduce the local demonstration if possible. If you are working alone, repeat setup in a clean environment and record exactly what you verified. Do not claim an independent reproduction unless someone else actually performed it.

**Acceptance check:** a reader can understand how to start, test and stop your local application and how to respond to at least one simulated failure.

## 10. Day 7: Present the engineering evidence

Prepare a short demonstration rather than a feature tour.

Show the current-evidence case, a stale or missing-data case, an access-denied case and one injected dependency failure. Explain the business interpretation, application-owned boundary, supporting evidence and observed result for each.

Then present the evaluation summary, one technical trade-off, unresolved issues and a release recommendation.

A credible conclusion may be that the local demonstration is ready for further engineering, but not ready for enterprise deployment. That is an acceptable result.

**Acceptance check:** the presentation distinguishes what you implemented, what you tested, what you simulated and what remains unverified.

## 11. Organize your portfolio as engineering evidence

I would keep the project easy to reproduce and review. The following is a suggested learner repository structure, not a directory of files already implemented by this article.

```text
order-investigation-challenge/
  README.md
  customer-brief.md
  integration-contract.md
  app.py
  adapters/
  fixtures/
  tests/
  evaluation/
    cases.json
    results.md
  decisions/
    architecture.md
  operations/
    runbook.md
    pilot-readiness.md
  demo/
    walkthrough.md
```

If you reuse approved components, document where they came from, which revision you used and what you changed. Keep third-party attribution and applicable licence notices intact. Use relative links and repeatable test commands.

Avoid publishing confidential employer or customer materials. This project is deliberately fictional so that your engineering evidence can be reviewed without exposing enterprise information.

## 12. Assess your readiness through evidence

Use this rubric to review the project. Score each capability from 0 to 3 using the same evidence scale.

| Score | Evidence standard |
|---|---|
| 0 | No implementation or supporting artifact |
| 1 | Described the approach, but cannot demonstrate it |
| 2 | Demonstrated locally with documented limitations |
| 3 | Reproducible demonstration with appropriate tests, failure evidence and clear boundaries |

| Capability | Evidence to inspect |
|---|---|
| Customer problem framing | Brief, scope and observable acceptance criteria |
| Integration engineering | Field mapping, adapter and regression test |
| Application engineering | End-to-end execution and structured outputs |
| Exception handling | Typed failure results and review evidence |
| Evaluation | Expected versus observed cases and honest reporting |
| Delivery and operations | Reproduction instructions, runbook and readiness decision |
| Technical communication | Walkthrough, trade-off and limitations |

The maximum is 21. As a learning target, I would aim for at least 2 in every capability, rather than use a high total to conceal a missing control.

A failed authorization test, unsupported material claim or prohibited external action blocks the local release decision regardless of the score. This rubric is my proposed self-assessment aid, not a validated certification or predictor of hiring success.

## My perspective

An experienced RPA developer does not need to discard years of enterprise delivery experience to move towards Forward Deployed Engineering.

The opportunity is to convert that experience into stronger software engineering evidence: reliable interfaces, explicit boundaries, structured evaluation, useful technical communication and operational ownership.

The seven-day challenge is a starting point. A small solution that another engineer can reproduce and that behaves predictably when evidence is missing is more useful than a large demonstration whose behaviour nobody can explain.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [What Does a Forward Deployed Engineer Actually Do?](./what-does-a-forward-deployed-engineer-do.md)
- [How a Forward Deployed Engineer Takes an AI Prototype to an Enterprise Pilot](./fde-prototype-to-enterprise-pilot.md)
- [How to Validate Enterprise Integrations Before Building an AI Agent](./validate-enterprise-integrations.md)
- [What Skills Do RPA Developers Need for Agentic AI?](./rpa-agentic-ai-skills.md)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The customer brief, acceptance cases and project plan are synthetic teaching guidance. This article provides a challenge, not a newly implemented or tested end-to-end application. The previously published component tests are separate local results, and enterprise deployment, actual customer acceptance and model performance are not established.*

[Back to the repository](./README.md)
