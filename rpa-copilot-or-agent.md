# RPA, Copilot or AI Agent? A Practical Enterprise Decision Framework

*Choose the right level of autonomy for the task, not the most sophisticated technology.*

**Shweta Gajbhiye**

---

If an enterprise already has hundreds of automations, where should it introduce Agentic AI?

I would not start by identifying bots to replace. I would start by looking at the decisions inside each process.

A stable rule, an analyst interpreting a policy and an engineer investigating an unfamiliar exception are three different kinds of work. They do not necessarily need the same technology.

My guiding principle is simple: **use the least complex architecture that meets the business objective and keeps risk within acceptable limits.**

## 1. Distinguish the three patterns

For this framework, I use these terms to describe the responsibilities of a system rather than a particular vendor or product.

| Pattern | What it does | Who determines the next action? |
|---|---|---|
| Deterministic automation (including RPA) | Executes predefined steps and rules | The workflow and business rules |
| AI copilot | Retrieves, interprets or drafts information to assist a user | The human makes the business decision |
| AI agent | Selects permitted tools or next steps to pursue a defined objective | The system, within explicit boundaries |

An AI-enabled workflow with a fixed sequence is another useful option. For example, a model can classify an email within a conventional workflow without controlling which steps run next.

RPA is not the only deterministic option. Where a reliable API is available, I would compare direct integration, conventional software and RPA before choosing an implementation.

## 2. Five questions I ask before selecting an architecture

| Decision dimension | Question to ask | Design implication |
|---|---|---|
| Rules stability | Are the rules explicit, stable and testable? | Keep those decisions deterministic. |
| Context | Does the task require interpreting unstructured information or conflicting evidence? | Consider model-assisted interpretation. |
| Execution variability | Can we define the sequence of steps in advance? | If not, investigate whether bounded agentic orchestration adds value. |
| Consequence of error | What happens if the system makes an incorrect decision? | Restrict permissions, require approvals and preserve a safe fallback. |
| Evidence and economics | Can we measure outcomes against the current process, including the cost of errors and review? | Do not scale until the extra complexity is justified. |

I treat authorization as a constraint, not a score that can be offset by anticipated savings. A system that cannot enforce an essential control is not ready for the corresponding action.

## 3. Three enterprise scenarios

The following examples are fictional. They illustrate design decisions rather than report actual deployments or measured results.

### Scenario A: Validate employee expense claims

A finance team checks whether mandatory fields are present, receipts are attached and amounts comply with defined limits. Its policy explicitly specifies these rules.

**My choice: deterministic automation.**

A conventional workflow can validate the fields, compare amounts with the policy table and route failures to a review queue. RPA can handle legacy interfaces where necessary.

| Input | Expected outcome |
|---|---|
| Required fields present; amount within limit | Mark ready for the existing approval process |
| Required receipt missing | Route to review with a missing-receipt reason |
| Amount exceeds the configured limit | Route to the designated approver |

There is little justification for introducing model-based judgment into the threshold calculation itself. If interpreting a receipt becomes difficult, I can add a separate extraction component without changing the financial control.

**What I would measure:** validation accuracy against known cases, exception-routing correctness and processing time.

### Scenario B: Help HR answer a policy question

An HR specialist receives a question about remote-working eligibility. The answer depends on location, employment type and the applicable policy version. The specialist must interpret the available evidence before responding.

**My choice: a knowledge copilot.**

The system retrieves authorized policy passages, drafts an answer with citations and flags missing context. The specialist reviews the evidence and decides what to communicate.

If the applicable policy cannot be found, the copilot should explicitly abstain. It should not invent eligibility criteria or update an employee record.

A useful first pilot would include answerable questions, contradictory or outdated policies, and questions for which no authorized evidence exists.

**What I would measure:** supported-answer rate, correct abstention, unauthorized disclosure and specialist review effort.

### Scenario C: Investigate an unresolved service desk incident

A support engineer receives a ticket stating that an application stopped working after a configuration change. The investigation could require service status, recent change records, application logs or relevant runbooks. The next useful query depends on the evidence already found.

**My choice: a bounded AI agent, inside a governed workflow.**

I would allow the agent to choose among approved, read-only tools such as:

- Get service status.
- Retrieve logs for the authorized service.
- Look up recent configuration changes.
- Search approved troubleshooting runbooks.

The agent assembles an evidence-linked diagnosis and proposes a resolution. If it needs to restart a service or roll back a configuration, a separately enforced approval and execution workflow takes over. It cannot approve its own proposal.

I would set a tool-call budget, timeout and escalation condition. If evidence is insufficient, a tool fails repeatedly or the budget is exhausted, the investigation stops and transfers to a human with the available evidence.

**What I would measure:** diagnosis quality, time to a useful recommendation, correct escalation, tool usage and attempts to cross permission boundaries.

## 4. The architecture decision

| Dimension | Expense validation | HR policy support | Incident investigation |
|---|---|---|---|
| Rules | Explicit | Require interpretation | Investigation path varies |
| Context | Mostly structured | Policy text and employee context | Logs, records and runbooks |
| Next steps | Predetermined | Human-directed | Agent selects approved read tools |
| Boundary | Existing financial approval | HR reviews answer | Operator approves consequential changes |
| Recommended pattern | Deterministic | Copilot | Bounded agent |

The difference between the second and third scenarios is not simply the number of model calls. It is whether the system needs to select its next investigative action to achieve the objective.

Here is how I would structure the selection conversation:

```mermaid
flowchart TD
    A[Define task and outcome] --> B{Stable rules and sufficient structured inputs?}
    B -->|Yes| C[Deterministic automation]
    B -->|No| D{Can a predefined workflow handle the task?}
    D -->|Yes| E[Model-assisted workflow or copilot]
    D -->|No| F{Does adaptive tool selection add measurable value?}
    F -->|No| E
    F -->|Yes| G[Candidate bounded agent]
    C --> H[Validate controls and economics]
    E --> H
    G --> H
    H --> I{Acceptance criteria met?}
    I -->|Yes| J[Controlled pilot]
    I -->|No| K[Redesign or retain human handling]
```

## 5. Turn the decision into a pilot

Before investing in an agentic implementation, I recommend recording six things:

1. **Task and owner:** the specific decision or activity being improved and the person accountable for it.
2. **Baseline:** current volume, quality, handling time and exception rate.
3. **Alternatives:** deterministic, model-assisted and agentic options, including their integration constraints.
4. **Boundaries:** approved data, tools, actions, escalation conditions and approval authority.
5. **Evaluation:** representative normal cases, ambiguous cases, unavailable dependencies and prohibited requests, with expected outcomes.
6. **Exit criteria:** the minimum quality, cost and risk thresholds required to proceed, and the evidence that would cause the team to stop.

For example, an incident investigation pilot might require zero unauthorized state changes in its test set, a correct handoff whenever tools fail and a measurable reduction in investigation effort against a documented baseline. These are proposed criteria, not proven results. Passing a finite test set is not a guarantee of safety in production.

## 6. What this means for an RPA professional

Choose one automation you already understand and break it into tasks. Label each task as deterministic execution, interpretation, investigation or consequential action.

Then build one small experiment using Python, API calls and validated structured outputs. If the task needs adaptive investigation, introduce tool calling and workflow state. Test failed tools, ambiguous inputs and out-of-scope requests before giving the system any write permissions.

Document why you selected the architecture, what you deliberately kept deterministic, how you evaluated the outcome and where a human retains authority.

That is an important step towards thinking like an Agentic AI Engineer or a Forward Deployed Engineer. The engineering decision is inseparable from the business outcome and the responsibilities of the people using the system.

## My perspective

The strongest transformation is not the one with the largest number of AI agents.

It is the one that can explain why each component exists, demonstrate that it improves the process and show that the organisation remains in control.

**Transform the workforce, not just the workflow.**

---

## Further reading

- [Building effective AI agents (Anthropic)](https://www.anthropic.com/research/building-effective-agents). practical distinctions between predefined workflows and agents, and guidance on starting with simpler architectures.
- [NIST AI RMF Playbook](https://airc.nist.gov/airmf-resources/playbook/). a resource for integrating risk management throughout the lifecycle of AI systems.
- [From RPA to Agentic AI: What Comes Next?](./from-rpa-to-agentic-ai.md). the broader transition and learning path.

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The selection matrix and scenarios are illustrative recommendations. No implementation or test results are claimed in this article.*

[Back to the repository](./README.md)
