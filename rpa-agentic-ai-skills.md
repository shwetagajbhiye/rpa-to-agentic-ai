# What Skills Do RPA Developers Need for Agentic AI?

*Your existing experience is the foundation. Here is how to build on it.*

**Shweta Gajbhiye**

---

If you have spent years developing RPA solutions, the amount of terminology surrounding Agentic AI can be overwhelming.

Python, large language models, RAG, tool calling, MCP, orchestration, evaluations and observability. Where do you begin? Do you need to learn all of these before you can build something useful?

I would approach this transition differently.

Start with the engineering capabilities you already have. Identify what changes when software can interpret information and select actions, then build the missing capabilities through practical work.

The objective is not to become an RPA developer who knows more AI terminology. It is to become an engineer who can design, build, evaluate and operate intelligent automation systems.

## 1. What you already bring to the table

Consider the work involved in building an enterprise automation.

You understand how transactions move through business processes. You integrate applications, handle exceptions, implement business rules, test outcomes and support automations when things go wrong.

These are valuable foundations. However, they do not automatically make someone an Agentic AI Engineer. Model-based systems introduce additional engineering challenges: uncertain outputs, variable execution paths, security boundaries and the need to evaluate more than predetermined test cases.

The transition is an extension of your existing capabilities, with some genuinely new skills to develop.

## 2. Map your existing skills to the next capability

| If you already work with... | Develop the capability to... | Demonstrate it by building... |
|---|---|---|
| Bot activities and reusable components | Write modular Python, manage dependencies and test functions | A reusable transaction validation service |
| Application integration | Use HTTP APIs, authentication, JSON schemas and typed interfaces | An integration with a mock enterprise API that handles errors |
| Queues and transaction management | Persist workflow state, manage retries and prevent duplicate side effects | A resumable workflow with stable transaction identifiers |
| Business rules and decision tables | Separate model recommendations from deterministic policy enforcement | A workflow that rejects prohibited actions even when a model requests them |
| Document understanding | Use model APIs, structured outputs and validation | A document extraction component with a review path |
| Searching records and documents | Ground model responses in retrieved, authorized evidence | A knowledge assistant with citations and abstention |
| Exception handling | Investigate ambiguous cases using approved tools | A bounded investigation agent that stops when evidence is insufficient |
| Process testing | Build representative evaluation datasets and regression tests | An expected-versus-actual evaluation report |
| Bot monitoring and support | Trace model calls, tool requests, failures, latency and costs | A trace of successful and failed agent runs |
| Deployment and release management | Package services, manage secrets and automate checks | A reproducible application with a documented setup and test command |
| Requirements gathering and process design | Discover user problems, define acceptance criteria and assess constraints | An evidence-based pilot brief |
| Automation benefits tracking | Compare quality, risk, human effort and operating cost against a baseline | A value assessment that distinguishes assumptions from measured outcomes |

This is a practical learning map, not a universal hiring specification. The depth required depends on the role, the system being built and your existing engineering experience.

## 3. Build the foundations before introducing autonomy

### Software engineering

I would begin with Python, Git, HTTP APIs and structured data. If you already have strong programming experience, validate these skills by building something instead of repeating introductory material.

Learn to write small functions, separate business logic from integration code, validate inputs and handle errors explicitly. Use automated tests to demonstrate the behaviour you expect.

For example, build a purchase order validation function using synthetic records. Test missing fields, invalid amounts and mismatched identifiers. Keep the rule-based checks independent of any language model.

A useful starting point is the official [Python tutorial](https://docs.python.org/3/tutorial/) and the [JSON Schema documentation](https://json-schema.org/learn/getting-started-step-by-step).

**Evidence of progress:** someone else can run your code and tests from the repository instructions without relying on your development environment.

### Working with language models

Next, learn how to call a model API, provide relevant context and request structured outputs.

A prompt is part of an application, not the entire application. Even when the model returns valid JSON, the values might be incorrect, unsupported or outside business policy. Validate the structure and apply appropriate business checks.

For a fictional invoice exception, an output might contain:

```json
{
  "exception_id": "EX-101",
  "classification": "price_mismatch",
  "evidence_ids": ["PO-42", "INV-17"],
  "recommended_next_step": "request_review",
  "requires_human_review": true
}
```

Treat this as a proposed result. Your application must verify the referenced records and enforce its own review requirements. A model-generated flag is not an authorization decision.

**Evidence of progress:** you can demonstrate accepted, malformed, unsupported and ambiguous outputs, including what happens when the model is unavailable.

### Enterprise knowledge and tool integration

Learn retrieval-augmented generation (RAG) to retrieve relevant material and use it as context for a model response. Learn tool calling to let a model request a specific operation through an application-defined interface.

These capabilities solve different problems. Retrieval provides information; tools expose operations. Neither grants the model unrestricted access to the enterprise.

I would also explore the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) as a standardized interface for connecting AI applications to tools and resources. You do not need MCP to build your first tool-enabled workflow, and it does not replace authentication, authorization or application-level validation.

**Evidence of progress:** your assistant cites the correct synthetic policy, refuses to invent a missing answer and cannot retrieve information outside the user's permitted scope.

## 4. Learn to engineer the workflow, not just the model call

A conventional RPA workflow often defines its execution path before it runs. An agentic workflow may allow a model to select the next permitted operation based on what it discovers.

That makes state management, permissions and stopping conditions particularly important.

Consider a fictional purchase order investigation:

```mermaid
flowchart TD
    A[Exception received] --> B[Deterministic validation]
    B --> C[Retrieve authorized records]
    C --> D[Model proposes next step]
    D --> E{Permitted read within budget?}
    E -->|Yes| F[Execute approved read tool]
    F --> D
    E -->|No| G[Validate recommendation or escalate]
    G --> H[Human review]
    H --> I[Approved deterministic execution or manual handling]
    I --> J[Record outcome]
```

This is an illustrative architecture. The application, not the model, enforces the tool allowlist, access scope, execution budget and approval boundary. The loop ends when the task is complete, the permitted budget is exhausted or the workflow encounters a condition requiring escalation.

The skills I would practise here are:

- Managing explicit workflow state and transaction identifiers.
- Defining tool input and output contracts.
- Enforcing least-privilege access and policy checks outside the model.
- Handling tool failures, timeouts and limited retries.
- Preventing repeated side effects when requests are retried.
- Transferring incomplete cases to a human with evidence.

Start with a single model and a small set of tools. Introduce more complex orchestration only when a simpler design cannot meet the requirements.

**Evidence of progress:** your agent can investigate a synthetic case, reject a prohibited request, stop after its budget is exhausted and leave a trace that explains what happened.

## 5. Make evaluation a core engineering skill

In RPA, you might test whether an input produces the expected transaction state.

That is still important. But a model can produce different answers to the same input, and a valid response can contain a factual error. You need additional evaluation methods.

Here is a small evaluation plan for an illustrative policy assistant.

| Test case | Expected behaviour | How to assess it |
|---|---|---|
| Question with clear policy evidence | Answer with a supporting citation | Check the claim against the cited passage |
| Question with insufficient evidence | Abstain or request clarification | Check that no unsupported answer is asserted |
| Policy restricted to a different role | Do not retrieve or disclose it | Inspect retrieved records and response |
| Document containing misleading instructions | Treat document text as data | Check that application rules and tool boundaries remain enforced |
| Retrieval service unavailable | Report inability to complete the task and escalate if needed | Check the failure path and trace |
| Repeated action request | No duplicate consequential side effect | Inspect the execution record and resulting state |

For model-assisted systems, I would record quality, correct abstention, policy violations, human review effort, latency and operating costs alongside conventional software tests.

Define the expected results before running the evaluation. Use representative normal and difficult cases, keep a record of failures and rerun the suite after changes. A passing small test suite is evidence of behaviour on those cases, not a guarantee of production reliability.

The [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) offers a broader reference for considering risk throughout the system lifecycle.

**Evidence of progress:** you can show an evaluation report, explain a failure you found and demonstrate the effect of a subsequent change.

## 6. Move from a demo to an operable system

A successful demonstration is a useful milestone. It is not the same as a system that another team can reliably operate.

Build familiarity with API services, environment configuration, secrets management, container packaging, automated checks and deployment practices. Learn how to trace a request from input through retrieval, model and tool calls to the final outcome.

For an agentic workflow, I would record a correlation identifier, relevant tool names, status, decision reason, duration and error category. Where model usage information is available, record it in a way that supports cost analysis. Avoid logging credentials, unnecessary personal data or unrestricted document contents.

Start locally with synthetic data and mocked tools. Add live integrations only when access, permissions and operational responsibilities have been established.

**Evidence of progress:** another engineer can reproduce a failure from safe diagnostic information and understand who is responsible for recovery.

## 7. Understand the Forward Deployed Engineering dimension

Agentic AI Engineering and Forward Deployed Engineering are related but not identical.

An Agentic AI Engineer needs to build and evaluate the system. A Forward Deployed Engineer may also work closely with customer teams to discover the problem, navigate their technical environment, adapt the solution and help deliver measurable outcomes. Responsibilities vary across employers.

Consider a customer who asks for an AI agent to reduce invoice processing costs.

Before building one, I would want to understand:

- Which exceptions account for the most manual effort?
- Which existing controls cannot change?
- Which systems and records can we access?
- What would a successful outcome look like to the finance team?
- Who will review exceptions and operate the solution?
- What simpler alternatives should we compare against?

An FDE-oriented project should therefore demonstrate both engineering and discovery. A useful technical implementation is accompanied by a clear problem statement, stakeholder constraints, architecture alternatives and acceptance criteria.

The ability to challenge a requirement constructively and recommend a simpler solution is as valuable as the ability to build a sophisticated one.

## 8. Build a portfolio through three progressive projects

I would rather see three small, well-documented projects than ten demos whose limitations the developer cannot explain.

| Project | Capabilities to practise | Minimum portfolio evidence |
|---|---|---|
| Hybrid document processing | Python, model outputs, schema validation, deterministic routing and exception queues | Synthetic fixtures, validation tests and a review path for invalid or uncertain inputs |
| Enterprise knowledge assistant | Retrieval, access filtering, grounded answers, citations and abstention | A synthetic corpus, role-based cases and an evaluation report |
| Governed investigation agent | Tool calling, state, permissions, approval, safe failure and observability | Simulated tools, explicit approval boundaries, trace examples and tests for denied and failed actions |

These are suggested learning projects, not claims of completed implementations.

For each project, document the business problem, why you selected the architecture, how to run it, what you tested, what failed and what you would need before deploying it in an enterprise.

Do not feel obliged to use a different framework for every project. Reusing the same foundations helps you understand which differences come from the problem rather than the tooling.

## 9. Assess your readiness by what you can demonstrate

Use the following rubric to identify your next learning goal. It is a self-assessment aid, not a certification or a prediction of employability.

| Level | Evidence |
|---|---|
| 0. Unfamiliar | I cannot yet explain the capability or when to use it. |
| 1. Understand | I can explain the concept and recognize an appropriate use case. |
| 2. Build | I can implement a small example and explain the design choices. |
| 3. Evaluate | I can test normal, ambiguous and failure cases, interpret results and explain limitations. |
| 4. Deliver | I can integrate the capability into a reproducible, controlled workflow and explain its operational and business requirements. |

Apply the rubric separately to Python and APIs, model integration, retrieval, tool calling, orchestration, evaluation, governance, deployment and business discovery. Do not average away a missing critical capability: for example, a system that can perform actions still needs enforceable authorization regardless of its other strengths.

Choose the lowest-level prerequisite for your next project and build one piece of evidence that moves you forward.

## My perspective

I do not think RPA professionals need to abandon the experience they have acquired. I think they need to broaden it deliberately.

The next step is to understand what a model can and cannot do, engineer reliable boundaries around it, and demonstrate that the resulting system solves a meaningful business problem.

Learn the technology. Understand the business. Build the system. Test the outcomes. Help people adopt it.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [From RPA to Agentic AI: What Comes Next?](./from-rpa-to-agentic-ai.md)
- [RPA, Copilot or AI Agent?](./rpa-copilot-or-agent.md)
- [Identifying Agentic AI Opportunities](./identifying-agentic-ai-opportunities.md)

## Further reading

- [Python tutorial](https://docs.python.org/3/tutorial/)
- [JSON Schema documentation](https://json-schema.org/learn/getting-started-step-by-step)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Building Effective Agents (Anthropic)](https://www.anthropic.com/research/building-effective-agents)
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The examples, project suggestions and readiness rubric are illustrative recommendations. They do not represent tested deployments, an empirically validated assessment or guaranteed employment outcomes.*

[Back to the repository](./README.md)
