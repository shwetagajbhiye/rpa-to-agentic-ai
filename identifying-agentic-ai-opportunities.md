# Identifying Agentic AI Opportunities

*How to assess your existing automation landscape and discover where Agentic AI can deliver meaningful business value.*

**Shweta Gajbhiye**

---

If you are an RPA developer, automation architect or enterprise transformation leader, you may be wondering where to start with Agentic AI.

My recommendation is to look at the processes you already understand.

A bot that runs successfully every morning may not need AI at all. But what happens to the transactions that it cannot process? Who investigates them, what information do they need, and how much effort does it take to resolve them?

These questions can reveal opportunities that are not visible when we look only at the activities that have already been automated.

## 1. Look beyond the successful bot run

Imagine a purchase order matching workflow. The bot matches standard transactions, but routes discrepancies to a queue.

A specialist opens the queue, checks the purchase order, looks for amendments, reads correspondence and decides who needs to resolve the issue.

The opportunity is not necessarily to replace the matching bot. It may be to reduce the specialist's investigation effort by helping assemble relevant evidence and recommend the next step.

I would keep the existing matching logic and approval controls intact. The investigation is the part of the process worth exploring.

This changes the discovery question from "Which bots should become agents?" to "Which parts of the business process would benefit from additional intelligence or adaptive execution?"

## 2. Five signs of an Agentic AI opportunity

| What you observe | What to investigate |
|---|---|
| Frequent manual exceptions | Are people following a fixed recovery procedure, or investigating unfamiliar situations? |
| Information spread across systems | Do people repeatedly search multiple sources and reconcile the results? |
| Unstructured inputs | Does the process depend on interpreting documents, emails or conversation history? |
| Variable investigation paths | Does the next useful action depend on evidence discovered during the task? |
| Repeated contextual decisions | Do specialists need to combine business rules with context to recommend a resolution? |

These are signals for discovery, not automatic reasons to build an agent.

A fixed set of lookups might be better implemented through APIs. Document classification might need a model-assisted workflow but no autonomous tool selection. An investigation that genuinely requires adaptive tool use may be a better candidate for a bounded agent.

I would also investigate the underlying process. An exception caused by bad master data might be cheaper and more reliable to eliminate at the source.

## 3. Build an opportunity inventory

Start with five to ten workflows you know well. Include existing automations and manual work surrounding them. For each workflow, record one specific task or exception rather than treating the entire process as a single AI opportunity.

Here is the worksheet I would use during an initial discovery discussion.

Copy this table into your own working document and complete one row per candidate task. Use measured data where it is available. Mark unknowns explicitly instead of inventing numbers.

| Field | What to record |
|---|---|
| Process and task | The business process and specific activity being assessed |
| Accountable owner | Who owns the outcome, exceptions and approval decisions |
| Current solution | RPA, API integration, manual handling or a hybrid |
| Volume and observation period | Number of transactions or tasks per week or month; dates observed |
| Exception or manual workload | Count, reasons and proportion of transactions needing human effort |
| Handling effort | Average active human minutes per case and source of the estimate |
| Current decision path | What people check, how they decide and what they do next |
| Information and dependencies | Systems, APIs, documents, policy versions, owners and access constraints |
| Business impact | Delay, rework, cost, service quality or risk |
| Candidate improvement | What the proposed system would actually do |
| Control boundary | Allowed data, permitted actions, required approvals and prohibited actions |
| Success evidence | A baseline, measurable outcome, test cases and exit criteria |
| Discovery status | Investigate, retain, simplify, pilot candidate or blocked |

Do not assume that every exception requires AI. Group exceptions by cause and start with the largest recurring categories. Separate temporary system failures from cases that genuinely require interpretation or investigation.

## 4. Work through a fictional enterprise portfolio

The following examples are synthetic. The volumes and handling times are assumptions for illustrating the method, not real organisational data or measured results.

| Function and task | Monthly task volume | Manual cases per month | Active minutes per manual case | Current monthly manual hours |
|---|---:|---:|---:|---:|
| Finance: invoice discrepancy investigation | 2,000 | 300 | 12 | 60 |
| HR: policy question support | 500 | 350 | 8 | 46.7 |
| Procurement: purchase order discrepancy investigation | 800 | 160 | 15 | 40 |
| IT: unresolved service desk ticket investigation | 600 | 180 | 20 | 60 |
| Customer Service: classify incoming requests | 3,000 | 600 | 4 | 40 |

Monthly manual hours = manual cases × active handling minutes / 60.

This is a workload baseline, not an estimate of hours an AI system will save.

Here is how I would interpret the portfolio.

| Task | What makes it interesting? | First design to explore |
|---|---|---|
| Invoice discrepancy investigation | The specialist may need to reconcile records and interpret supporting documents. | Preserve validation and payment controls; try evidence retrieval and assisted investigation. |
| HR policy questions | The answer depends on authorized policies and employee context. | A retrieval-based copilot with citations and human review. |
| Purchase order discrepancies | Different exception types may require different records or follow-up queries. | A hybrid workflow; consider bounded investigation only if fixed routing is insufficient. |
| Unresolved IT tickets | The next diagnostic lookup depends on the evidence already found. | A bounded, read-only investigation agent with escalation. |
| Customer request classification | Most work is interpreting text and assigning a known category. | Structured model outputs with deterministic routing and a review queue. |

Notice that the last example has the highest transaction volume but may not require an agent. Conversely, the IT example may benefit from adaptive investigation, even though the volume is lower.

The architecture should follow the work.

## 5. Prioritise opportunities before building

I would use a simple discovery rubric to compare candidates. The following scores are deliberately lightweight and illustrative.

| Dimension | 1 | 2 | 3 |
|---|---|---|---|
| Business value | Limited improvement | Meaningful improvement | Material, measurable pain point |
| Technical feasibility | Dependencies unavailable | Some integration work needed | Authorized interfaces and representative data available |
| Evaluation readiness | No reliable baseline or expected outcomes | Partial evidence available | Baseline and representative test cases available |

Add the three scores for a discovery priority out of nine. Higher scores suggest a better candidate for investigation, not automatic approval to deploy.

Risk is a separate gate. I would not use a high value score to compensate for an inability to enforce permissions, protect sensitive data or obtain required approval.

For example, assume a team has the following evidence after interviewing process owners.

| Candidate | Value | Feasibility | Evaluation | Total | Control gate |
|---|---:|---:|---:|---:|---|
| Finance investigation | 3 | 2 | 2 | 7 | Conditional: confirm read scope and isolate payment actions |
| HR policy support | 2 | 3 | 2 | 7 | Conditional: confirm role-based retrieval and policy versions |
| Procurement investigation | 2 | 2 | 2 | 6 | Conditional: verify access to amendments and correspondence |
| IT investigation | 3 | 3 | 3 | 9 | Pass for a synthetic read-only pilot only |
| Customer request classification | 2 | 3 | 3 | 8 | Pass for a synthetic classification pilot only |

The IT candidate is my first choice if the objective is to learn whether adaptive investigation creates additional value. Customer request classification is a good simpler AI engineering project and may be easier to deliver.

These scores reflect fictional assumptions about availability and controls, not intrinsic properties of the functions. In a real organisation, the evidence could reverse the ranking.

## 6. Turn an opportunity into a first project

For the IT investigation example, I would define a small experiment.

**Problem:** Support specialists spend time collecting evidence for unresolved tickets.

**Proposed scope:** Read a synthetic incident record, retrieve relevant service status and approved runbook information, choose a next read-only lookup when necessary, and return an evidence-linked recommendation.

**Out of scope:** Restarting services, modifying configurations, accessing unrelated logs or automatically closing incidents.

**Baseline:** Compare the agent with a fixed lookup workflow and the existing human investigation procedure using the same representative cases.

For a rough value hypothesis, suppose the current 180 manual investigations take 20 active minutes each, and a proposed system could reduce the average human effort to 12 minutes including review.

- Current effort: 180 × 20 / 60 = 60 hours per month.
- Proposed effort: 180 × 12 / 60 = 36 hours per month.
- Hypothetical gross capacity released: 24 hours per month.

That is not a realised benefit. It excludes implementation, model, monitoring and support costs, and assumes equivalent volume and resolution quality. I would verify the handling-time hypothesis in a controlled evaluation before making an investment decision.

I would also test insufficient evidence, unavailable tools, misleading instructions in retrieved records and prohibited actions. The pilot should stop and escalate when it cannot produce a reliable recommendation.

The intended outcome is a recommendation a support engineer can review, not unrestricted autonomous operation.

## 7. Connect the opportunity to your engineering skills

An opportunity inventory can also help you decide what to learn next.

| Opportunity you discover | Skills to develop | What you can demonstrate |
|---|---|---|
| Unstructured customer requests | Python, model APIs, structured outputs, schema validation | A tested classification and routing component |
| Policy interpretation | Retrieval-augmented generation, access filtering, citation and abstention evaluation | A knowledge assistant that cites authorized evidence |
| Investigation across systems | REST APIs, tool calling, workflow state, timeouts and tracing | A bounded agent that uses approved tools and handles failures |
| Financial exceptions | Deterministic validation, approval boundaries, audit records and human handoff | A hybrid workflow with explicit controls |
| Unclear process requirements | Stakeholder discovery, process analysis, baseline definition and acceptance criteria | A pilot brief and evidence-based architecture decision |

For someone moving towards Agentic AI Engineering, the goal is to build these capabilities into a working system and evaluate the results.

For someone exploring Forward Deployed Engineering, the same exercise also develops the ability to discover problems with users, assess enterprise constraints and translate a business need into an engineering decision.

Start with one problem. Build the smallest useful solution. Compare it against a simpler alternative. Document what works, what fails and what would justify taking it further.

## My perspective

Existing automation portfolios are a valuable starting point because they reveal how work is currently performed and where people still need to intervene.

I would not measure the success of an Agentic AI transformation by the number of bots converted into agents. I would measure it by the business problems solved, the quality of the outcomes and the capabilities people develop in the process.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [From RPA to Agentic AI: What Comes Next?](./from-rpa-to-agentic-ai.md)
- [RPA, Copilot or AI Agent? A Practical Enterprise Decision Framework](./rpa-copilot-or-agent.md)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*All examples, scores and calculations are illustrative. The worksheet and prioritisation rubric are proposed discovery methods, not empirically validated instruments. No deployment or measured benefit is claimed.*

[Back to the repository](./README.md)
