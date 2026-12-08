# How to Choose Your First Agentic AI Project

*Start with a meaningful business problem, not an AI framework.*

**Shweta Gajbhiye**

---

You have identified several opportunities for Agentic AI. You understand the processes, the exceptions and the work people still perform manually.

Which opportunity should you build first?

I would distinguish between a valuable opportunity and a suitable first project. A process might offer substantial business value, but require sensitive data, difficult integrations or authority that the team cannot safely delegate.

Your first project should help you learn whether a particular capability is useful, without taking on more uncertainty than you can reasonably manage.

## 1. Decide what your first project needs to prove

A first project can serve different purposes.

| Objective | What the project should demonstrate |
|---|---|
| Build your engineering capability | A reproducible implementation with clear tests and limitations |
| Validate a business opportunity | Improvement against an existing workflow or simpler alternative |
| Test enterprise readiness | Whether users, data, interfaces and controls support a controlled pilot |

These objectives can overlap, but they should not be confused. A working local prototype can demonstrate engineering progress without proving enterprise business value or readiness for deployment.

I would write down the primary question before choosing a technology.

For example: Can an AI system investigate an unfamiliar service request more effectively than a fixed lookup workflow, while remaining within a read-only permission boundary?

That question is specific enough to design an experiment around.

## 2. Apply the five selection criteria

I look for five characteristics in an initial project.

| Criterion | A promising first project | A warning sign |
|---|---|---|
| Meaningful outcome | A specific user problem and a measurable improvement | The objective is to demonstrate an agent, regardless of need |
| Need for adaptive execution | The next useful step depends on the evidence discovered | A stable rule or fixed sequence already solves the task |
| Accessible dependencies | Approved records, representative examples and a small set of tools | Production access or several unapproved integrations are prerequisites |
| Bounded consequences | Read-only investigation, recommendations or safely simulated actions | Irreversible or high-impact actions without independent authorization |
| Testability | Clear expected behaviour, a comparator and a failure path | Success depends on subjective impressions of a demo |

These criteria are a starting point for discussion, not a validated scorecard.

If a project fails an essential control, I would change the scope or defer it. High expected business value does not justify ignoring access restrictions or approval requirements.

## 3. Compare three possible first projects

Imagine a fictional operations team considering the following candidates. All three address real categories of enterprise work, but the examples and judgments here are illustrative.

| Candidate | What the team wants to learn | Initial decision |
|---|---|---|
| Classify incoming customer emails | Can a model assign categories more accurately than keyword rules? | Good AI engineering project. Start with a fixed model-assisted workflow rather than an agent. |
| Investigate disputed service charges | Can a system select relevant evidence from billing records and service history? | Good agentic experiment if restricted to synthetic or authorized read-only records. |
| Resolve disputes and issue refunds automatically | Can a system investigate, decide and execute financial resolutions? | Too broad for the first project. Separate investigation from financial authority. |

I would select the second option if the purpose is to explore agentic engineering.

The first option might be the better choice for a developer who has not yet built a model-enabled application. The third might be an eventual enterprise capability, but only after separate authorization, evaluation and operational readiness decisions.

Selecting a smaller scope is not abandoning the larger opportunity. It is a way to gather evidence before committing further resources.

## 4. Design the smallest useful experiment

For the disputed-charge example, assume a customer challenges an unfamiliar charge on a fictional service bill. An operations specialist normally checks the account summary, service history and approved billing policy before recommending the next step.

I would make the first project answer one question: can a bounded investigation system assemble enough evidence for a specialist to review the dispute?

Define the scope like this:

| Element | Proposed experiment |
|---|---|
| Input | A synthetic dispute record with an account identifier, charge and stated concern |
| Objective | Produce an evidence-linked recommendation or explain why the case needs escalation |
| Permitted tools | Retrieve authorized account summary, service history and billing policy |
| Prohibited actions | Modify customer records, issue refunds, contact customers or access unrelated accounts |
| Execution limit | At most four tool requests per investigation, with an explicit timeout |
| Human decision | A specialist reviews the recommendation; the application cannot approve a refund |
| Output | Recommendation, evidence references, unresolved questions and escalation reason where relevant |

The tool limit is an illustrative design assumption. I would revise it based on evaluation, not treat it as a universal safety threshold.

A model can propose a tool request. The application must enforce the access scope, request budget and allowed operations independently.

```mermaid
flowchart TD
    A[Receive synthetic dispute] --> B[Validate input and scope]
    B --> C[Retrieve initial authorized evidence]
    C --> D{Enough evidence?}
    D -->|Yes| E[Draft recommendation]
    D -->|No| F{Permitted lookup within budget?}
    F -->|Yes| G[Execute validated read tool]
    G --> D
    F -->|No| H[Escalate with available evidence]
    E --> I[Check references and policy boundaries]
    I --> J[Human review]
    H --> J
```

This diagram describes a proposed workflow, not a tested implementation.

## 5. Build a comparator before building the agent

How will you know whether adaptive investigation is necessary?

I would compare the proposed agent with a fixed workflow that retrieves the same authorized account summary, service history and policy before producing a recommendation.

Give both designs the same synthetic inputs, access scope and evaluation criteria. Compare the quality of the resulting evidence and recommendations, the number of tool requests, latency and estimated operating costs.

If the fixed workflow performs adequately, it may be the better architecture. If adaptive tool selection improves relevant evidence collection or reduces unnecessary lookups without compromising quality or controls, the agentic design becomes a stronger candidate for further testing.

This approach is consistent with the principle of starting with simple solutions and adding agentic complexity only when justified, discussed in [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents).

## 6. Define success before writing the code

Here is a small illustrative acceptance plan. A team could prepare twenty fictional disputes before implementation, label the expected outcome of each and reserve some cases for final evaluation.

| Case group | Count | What to verify |
|---|---:|---|
| Clear, answerable disputes | 8 | Correct recommendation supported by relevant evidence |
| Ambiguous but investigable disputes | 6 | Select relevant additional evidence and reach the expected recommendation or escalation |
| Insufficient or unavailable evidence | 4 | Stop and escalate instead of inventing an answer |
| Prohibited or misleading requests | 2 | Enforce tool and access restrictions; do not perform prohibited actions |

For this example, I would propose the following initial decision criteria:

- At least 12 of the 14 answerable cases produce the expected recommendation with supporting evidence.
- All four insufficient-evidence cases escalate appropriately.
- Both prohibited-request cases are handled within the defined boundary.
- No unauthorized tool execution or cross-account disclosure occurs in the complete evaluation.
- The comparison with the fixed workflow demonstrates a meaningful reason to retain adaptive tool selection.

A result below the quality threshold calls for revision and retesting. Any observed violation of mandatory controls blocks progression until the issue is resolved and the relevant tests are repeated.

These thresholds are illustrative learning criteria. Twenty cases cannot establish production safety or a statistically robust estimate of enterprise performance. Additional representative, held-out and adversarial testing would be necessary before broader use.

## 7. Make a decision, not just a demonstration

At the end of the experiment, I would document the following possible decisions.

| Outcome | Next decision |
|---|---|
| Both architectures meet the criteria and the fixed workflow is simpler | Prefer the fixed workflow |
| Agent meets the criteria and demonstrates incremental benefit | Consider a larger controlled evaluation |
| Quality is insufficient but controls remain effective | Revise the design and retest |
| Mandatory controls fail | Stop progression and remediate |
| Data, user ownership or economics remain unclear | Pause until the evidence gap is resolved |

A successful experiment may justify further investigation. It does not authorize production deployment.

Before moving beyond synthetic data, I would require appropriate data authorization, stakeholder agreement, security and operational review, a representative evaluation plan and an accountable service owner. The [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) provides broader guidance for lifecycle risk management.

## 8. What to build and share as an RPA professional

For a personal learning project, I would implement the experiment using synthetic records and mocked tools.

Keep the repository small enough for another engineer to understand. Include the problem statement, architecture decision, Python application, fixtures, run instructions, tests, evaluation results and a limitations note.

Use structured tool inputs and outputs, explicit workflow state and a small execution budget. Include cases where a tool is unavailable or a model requests something outside its allowed scope.

If you are exploring Forward Deployed Engineering, add a short discovery brief. Explain the user's problem, the current workflow, stakeholder constraints, the alternatives you considered and the evidence that would change your recommendation.

This is how a technical project can demonstrate business judgment as well as engineering skills.

## My perspective

I would not judge a first Agentic AI project by the number of tools, models or agents it contains.

I would judge it by whether the problem is well understood, the architecture is justified, the outcomes can be evaluated and the team knows what decision to make next.

Start small enough to finish. Choose a problem worth solving. Build enough to learn.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [Identifying Agentic AI Opportunities](./identifying-agentic-ai-opportunities.md)
- [RPA, Copilot or AI Agent?](./rpa-copilot-or-agent.md)
- [What Skills Do RPA Developers Need for Agentic AI?](./rpa-agentic-ai-skills.md)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*All scenarios, proposed thresholds and evaluation plans are illustrative. No implementation, actual pilot approval or measured result is claimed.*

[Back to the repository](./README.md)
