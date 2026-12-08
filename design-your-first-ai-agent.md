# How to Design Your First AI Agent

*From a business problem to an agentic system architecture.*

**Shweta Gajbhiye**

---

In traditional RPA, I can often design a workflow by defining the activities a bot will execute, the conditions it will check and the exceptions it will handle.

Designing an AI agent introduces a different question.

What if the next useful activity cannot always be determined until the system has examined the information it receives?

Instead of specifying every possible investigation path in advance, I can give a model a defined objective and a limited set of tools. The application can then allow the model to propose the next step while retaining control over what actually happens.

That does not mean abandoning workflow design. It means designing both the parts that can adapt and the boundaries that must remain predictable.

In this article, I will walk through how I would architect a first AI agent, using a fictional order investigation as a practical example.

If you are still deciding where to apply Agentic AI, start with [Identifying Agentic AI Opportunities](./identifying-agentic-ai-opportunities.md).

## 1. Understand the anatomy of an AI agent

An AI agent is not simply an LLM connected to a prompt. For the purpose of this design, I use the term to describe a system in which a model can select permitted operations to progress towards a defined objective.

I would separate six responsibilities in the architecture.

| Component | Responsibility |
|---|---|
| Model | Interprets the current information and proposes a next action or final response |
| Instructions | Describe the objective, relevant domain rules and expected response format |
| Tools | Provide narrowly defined interfaces to information or operations |
| Context | Supplies the relevant input, retrieved evidence and recent execution history |
| Orchestrator | Manages workflow state, validates proposed actions, invokes tools and determines when execution stops |
| Control and evaluation layer | Enforces permissions, validates results, records execution evidence and supports testing |

These are logical responsibilities, not necessarily six independent services. A small Python application can implement several of them.

The key distinction is between the model proposing an action and the application authorizing and executing it.

## 2. Define a clear objective and an observable result

Consider a fictional order fulfilment process.

A customer reports that an order has not arrived. An operations specialist needs to determine whether the order is delayed, whether a shipment exists, whether a carrier exception has occurred and what the appropriate next step might be.

Some orders require a shipment lookup. Others have not been dispatched and require a different investigation path.

I would design a read-only investigation agent rather than an agent that attempts to resolve the entire customer complaint autonomously.

| Design decision | Proposed scope |
|---|---|
| Objective | Investigate the status of one authorized order |
| Input | Case ID, order ID and a brief description of the concern |
| Output | Evidence-linked explanation, recommended next step and unresolved questions |
| Permitted actions | Read the authorized order, associated shipment, fulfilment exception and approved guidance |
| Prohibited actions | Change the order, issue refunds, change delivery instructions or contact the customer |
| Completion condition | A supported recommendation can be returned, or the case is escalated with the available evidence |
| Human responsibility | An operations specialist reviews the result and decides how to resolve the case |

A clear objective should tell the system when to stop, not just what to do.

## 3. Design the architecture before choosing a framework

Here is the logical architecture I would use.

```mermaid
flowchart TD
    A[Authorized case request] --> B[Validate input and identity]
    B --> C[Orchestrator and run state]
    C --> D[Build bounded model context]
    D --> E[Language model]
    E --> F{Proposed next step}
    F -->|Tool request| G[Validate schema and policy]
    G -->|Permitted| H[Execute approved read tool]
    H --> I[Validate and record tool result]
    I --> C
    G -->|Denied or exhausted| J[Escalate with evidence]
    F -->|Final response| K[Validate output and evidence references]
    K -->|Valid| L[Specialist review]
    K -->|Invalid| J
    J --> L
    C -.-> M[Audit events and execution metrics]
    G -.-> M
    I -.-> M
    K -.-> M
```

A conventional RPA workflow might run the order, shipment, exception and policy lookups in a fixed order.

This design permits the model to propose a different sequence based on the information retrieved. The orchestrator remains responsible for the execution limits and every tool call.

There is no requirement to introduce a multi-agent system. I would start with one model, one orchestrator and a few tools, and consider additional complexity only if evaluation demonstrates a need.

## 4. Design tools as contracts, not unrestricted access

I would not give the model a generic interface that can query any enterprise system or invoke arbitrary code.

Instead, I would define narrow tools that reflect the actual operations needed for the task.

| Tool | Input | Output | Application-enforced boundary |
|---|---|---|---|
| get_order | order_id | Status, dispatch state, shipment ID if available | Only the order authorized for the current case |
| get_shipment | shipment_id | Carrier status and delivery event references | Shipment must belong to the authorized order |
| get_fulfilment_exception | order_id | Open exception category and status | Only the authorized order |
| get_guidance | topic | Relevant approved guidance and version | Approved topics and documents accessible to the current user |

For example, the model-visible function contract for a shipment lookup might be expressed using a JSON Schema-style declaration.

```json
{
  "name": "get_shipment",
  "description": "Read shipment status for the authorized order.",
  "parameters": {
    "type": "object",
    "properties": {
      "shipment_id": {
        "type": "string",
        "pattern": "^S-[0-9]+$"
      }
    },
    "required": ["shipment_id"],
    "additionalProperties": false
  }
}
```

This is an illustrative function declaration, not a provider-specific API payload.

A schema can reject malformed inputs. It cannot establish whether the user is authorized to view a particular shipment.

The tool adapter must independently verify that the requested shipment belongs to the case's authorized order. The authenticated user identity and allowed resource scope should come from trusted application state, not from a model-generated argument.

I would also validate tool responses. A timeout, invalid response or missing record must not be interpreted as proof that an order does not exist.

## 5. Separate context, workflow state and memory

These terms are often used interchangeably, but I find it useful to distinguish them in an engineering design.

| Concept | What I would store in this example |
|---|---|
| Model context | Objective, instructions, relevant evidence and bounded recent tool results |
| Workflow state | Case identity, authorized scope, tool-call count, evidence references, execution status and error categories |
| Longer-term memory | Optional information retained beyond the current case, subject to a defined purpose and data policy |

My first implementation would not require persistent conversational memory across cases. I would retain only the run state and authorized evidence needed to complete or audit the investigation.

An illustrative state record might look like this:

```json
{
  "case_id": "C-104",
  "authorized_order_id": "O-812",
  "status": "investigating",
  "tool_calls_used": 1,
  "tool_call_budget": 4,
  "evidence_ids": ["ORDER-O-812-v1"],
  "errors": []
}
```

This is application-owned state. The model receives only the subset needed for its task and cannot change permissions or reset its own execution budget.

Retrieved documents and tool responses are information, not trusted instructions. I would treat instructions embedded in order notes or external records as untrusted content and enforce the tool policy regardless of what the model proposes.

For more complex systems, retrieval-augmented generation (RAG) can help retrieve relevant guidance. I would add it when there is a genuine knowledge retrieval requirement, rather than treat a vector database as mandatory infrastructure for every agent.

## 6. Implement a bounded execution loop

The core orchestration pattern is relatively simple.

1. Validate the case and establish the authorized scope.
2. Supply the model with its objective, tools and relevant context.
3. Receive a structured proposal: tool request, final response or escalation.
4. Validate the proposal against the application policy.
5. Execute a permitted tool, record the result and update the context.
6. Stop when the task is complete, a control is violated, the budget is exhausted or a failure requires escalation.

Here is conceptual Python-style pseudocode for that pattern.

```python
def investigate(case, authenticated_user):
    state = create_authorized_state(case, authenticated_user)
    if state is None:
        return reject_request()

    while state.model_turns < MAX_MODEL_TURNS:
        if deadline_exceeded(state):
            return escalate(state, "timeout")

        state.model_turns += 1
        proposal = propose_next_step(build_context(state))

        if not valid_proposal(proposal):
            return escalate(state, "invalid_model_output")

        if proposal.kind == "escalate":
            return escalate(state, "insufficient_evidence")

        if proposal.kind == "final":
            if valid_evidence_references(proposal, state):
                return queue_for_specialist_review(proposal, state)
            return escalate(state, "unsupported_evidence_reference")

        if state.tool_calls >= MAX_TOOL_CALLS:
            return escalate(state, "tool_budget_exhausted")

        if not permitted(proposal.tool, proposal.args, state):
            return escalate(state, "tool_request_denied")

        state.tool_calls += 1
        result = execute_read_tool(proposal, state)

        if not valid_tool_result(result):
            return escalate(state, "tool_failure")

        record_evidence(state, result)

    return escalate(state, "model_turn_budget_exhausted")
```

This is an architectural sketch, not runnable code. The functions, exception handling, tool-level timeouts, audit persistence and model adapter would need to be implemented and tested.

I would ensure that model failures and unexpected tool exceptions also enter a controlled failure path. If retries are introduced, they must consume an explicit retry budget and respect the overall deadline.

Notice that the model does not control its own permissions, execution budget or completion validation. Also, validating evidence references only establishes that the references exist and are authorized; it does not prove that every claim is supported. Claim-level evaluation and specialist review remain important.

## 7. Walk through an agent run

Suppose a customer reports that order O-812 has not arrived.

All records and events below are invented for this example.

| Turn | Model proposal | Tool result or application decision |
|---|---|---|
| 1 | get_order(O-812) | Order dispatched; linked shipment S-421 |
| 2 | get_shipment(S-421) | Carrier reports delivery exception due to address clarification |
| 3 | get_guidance(address_clarification) | Approved guidance says the specialist should verify the address through the existing customer process |
| 4 | Return recommendation | Application checks references and queues the recommendation for specialist review |

The proposed final output could be:

```json
{
  "case_id": "C-104",
  "summary": "The order was dispatched. The carrier record reports an address clarification exception.",
  "evidence_ids": [
    "ORDER-O-812-v1",
    "SHIPMENT-S-421-v2",
    "GUIDANCE-ADDRESS-v3"
  ],
  "recommended_next_step": "Specialist to verify delivery address through the approved process.",
  "unresolved_questions": [
    "Whether the address supplied by the customer needs correction."
  ]
}
```

The agent does not change the address. It gives the specialist an evidence-linked recommendation.

Now consider another case in which the order record indicates that the order has not been dispatched and contains no shipment ID.

The model can propose a fulfilment exception lookup rather than a shipment lookup. This is where adaptive tool selection may be useful.

If it instead proposes reading a shipment associated with another customer's order, the application denies the request and records the escalation. The model's explanation does not override that boundary.

## 8. Select a technology stack that fits the architecture

I would choose a small stack to implement these responsibilities before adding more infrastructure.

| Requirement | Starting point | When to extend |
|---|---|---|
| Application and business logic | Python functions, types and tests | Separate services when integration or operational needs justify them |
| Model integration | A model API or local inference adapter with structured responses | Add alternatives when evaluation demonstrates a need |
| Tool interfaces | Python functions wrapping mocked data or REST APIs | Consider MCP for standardized tool and resource connectivity |
| Orchestration | An explicit loop and state object | Consider a workflow or agent framework when state graphs, resumability or coordination become more complex |
| State storage | In-memory run state for a local demonstration | Add durable storage for authorized recovery and audit requirements |
| Knowledge | Small approved document set or lookup interface | Add retrieval and indexing when document scale or search requirements warrant them |
| Evaluation and tracing | Automated tests, labeled fixtures and structured logs | Extend monitoring and evaluation for the intended operating environment |

MCP can standardize how an AI application connects to tools and resources. It is not a substitute for application authorization, workflow design or policy enforcement.

Frameworks can help implement orchestration, but understanding the execution loop and its boundaries first makes it easier to evaluate what a framework actually provides.

## 9. Test the components separately and together

Before connecting live enterprise systems, I would build synthetic fixtures and mocked tools.

| Test layer | Example acceptance case |
|---|---|
| Input validation | Missing order ID is rejected before model invocation |
| Tool contract | Malformed shipment ID is not executed |
| Authorization | A valid shipment ID belonging to another order is denied |
| Orchestration | The run stops at the tool or model-turn limit |
| Failure handling | A tool timeout routes the case to review without inventing a result |
| Model evaluation | A recommendation is supported by the retrieved records |
| Context security | Instructions inside a retrieved record cannot grant additional tool permissions |
| End-to-end behaviour | Undispatched and delayed-shipment cases follow useful, permitted investigation paths |

These are proposed tests, not executed results.

For model behaviour, I would use representative labeled cases, record the model and configuration, assess unsupported recommendations and repeat evaluations after changes. For business and security boundaries, I would test the deterministic enforcement directly, independently of whether the model normally behaves as intended.

I would also compare the agent with a fixed lookup workflow. If the fixed approach performs equally well with acceptable cost and latency, there may be no reason to retain adaptive execution.

## 10. Turn the architecture into your first engineering project

For a learning project, I would organize the implementation around these responsibilities.

```text
order-investigation-agent/
  README.md
  src/
    orchestrator.py
    model_adapter.py
    tools.py
    policy.py
    schemas.py
  fixtures/
    orders.json
    shipments.json
    exceptions.json
    guidance.json
  tests/
    test_tools.py
    test_policy.py
    test_orchestrator.py
  evaluations/
    cases.json
    results.md
```

Start with deterministic mock responses so that you can verify the orchestration without paying for model calls or depending on an external service. Then introduce the model adapter and compare the behaviour against your labeled cases.

Document the actual setup and execution commands once the implementation exists. Record what passed, what failed and which limitations remain.

A portfolio project becomes much more useful when another engineer can reproduce your work, understand your architectural decisions and challenge your assumptions.

## My perspective

I believe the transition from RPA to Agentic AI requires us to think carefully about what we delegate to a model and what we retain in application logic.

A model may help determine the next useful action. Engineering determines whether that action is permitted, how it is executed, how the system recovers and what evidence is available to the people responsible for its outcomes.

That is the distinction I want engineers to understand before introducing autonomy into enterprise workflows.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [RPA, Copilot or AI Agent?](./rpa-copilot-or-agent.md)
- [Identifying Agentic AI Opportunities](./identifying-agentic-ai-opportunities.md)
- [What Skills Do RPA Developers Need for Agentic AI?](./rpa-agentic-ai-skills.md)

## Further reading

- [Building Effective Agents (Anthropic)](https://www.anthropic.com/research/building-effective-agents)
- [JSON Schema documentation](https://json-schema.org/learn/getting-started-step-by-step)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The scenario, architecture, pseudocode, tool contracts and execution trace are illustrative design material. They are not a runnable implementation or evidence of tested or deployed software.*

[Back to the repository](./README.md)
