# What Does a Forward Deployed Engineer Actually Do?

*Bridging the gap between engineering capability and customer outcomes.*

**Shweta Gajbhiye**

---

Imagine two engineers building the same AI-powered application.

One is responsible for developing a reusable capability within a product. The other works with an enterprise customer to establish how that capability can solve an operational problem, integrate it into the customer's environment and make it useful to the people who will operate it.

Both are engineering roles. Their primary responsibilities, working context and measures of success may be different.

I see Forward Deployed Engineering (FDE) as a particularly relevant career direction for enterprise automation professionals who enjoy working at the intersection of technology, business processes and customer delivery.

But I would not describe it as a new name for an RPA developer, an AI engineer or a technology consultant. The role involves a distinct combination of software engineering, technical judgment, customer collaboration and accountability for delivery.

## 1. Understand what the role means in practice

A Forward Deployed Engineer is typically a hands-on engineer who works closely with customer or domain teams to make software capabilities effective in their operational environment.

The word forward refers to working close to the problem and the people experiencing it, rather than developing entirely independently of the deployment context. It does not necessarily mean being physically on the customer site every day.

I distinguish two related capabilities:

- Agentic AI Engineering focuses on designing, implementing and evaluating systems that use models, tools and controlled adaptive execution.
- Forward Deployed Engineering focuses on solving customer problems through hands-on engineering, including the work required to integrate, deploy and improve the solution in context.

An FDE may build agents, but may also build data pipelines, APIs, conventional applications and deterministic workflows. Agentic AI Engineering can be performed in a core product team without direct customer deployment responsibilities.

The intersection is valuable: an engineer can understand both how to build an AI system and how to make it work responsibly in an enterprise.

## 2. What employers actually describe

I would look at specific role descriptions rather than assume that every employer uses the title in the same way.

Three examples from published employer descriptions illustrate the differences.

| Employer | Emphasis in the example role description |
|---|---|
| [OpenAI](https://openai.com/careers/forward-deployed-engineer-%28fde%29-sf-san-francisco/) | Customer deployment of AI systems, application engineering, production adoption and feedback into product development |
| [Palantir](https://jobs.lever.co/palantir/5168e8fd-fec1-4fea-b7a1-81bdaea65850) | Working closely with customer operations, engineering applications for complex problems and following projects through delivery |
| [Accenture](https://www.accenture.com/in-en/careers/jobdetails?id=R00344052_en) | Integrating AI capabilities into enterprise environments, operational engineering, adoption and building reusable deployment patterns |

These are examples of employer expectations, not a comprehensive labour-market study. Advertisements may change or expire. Seniority, domain expertise, customer travel, technical stack and responsibility for post-launch support vary substantially.

My synthesis is that the common thread is not proficiency with one AI platform. It is the ability to turn a capability into a functioning solution under real customer constraints.

## 3. How FDE differs from adjacent roles

I find it useful to compare the primary orientation of each role rather than rank them by technical depth or seniority.

| Role | Typical primary orientation | Example deliverable |
|---|---|---|
| Software Engineer | Build and maintain software capabilities | Tested product component or service |
| Agentic AI Engineer | Engineer dependable model-driven workflows | Evaluated agent with restricted tools and observable execution |
| Solutions Architect | Design how components meet system and enterprise requirements | Architecture decisions, integration design and technical standards |
| Technology Consultant | Assess problems, recommend interventions and support change | Business case, roadmap or implemented solution, depending on engagement |
| Solutions Engineer | Demonstrate or validate product fit with prospective or existing customers | Technical demonstration, proof of concept or integration |
| RPA Developer | Automate defined business activities and support reliable execution | Tested automation with exception handling and operational handover |
| Forward Deployed Engineer | Apply hands-on engineering to a specific customer environment and its outcomes | Integrated solution, deployment evidence, adoption feedback and reusable improvements |

These boundaries are not exclusive. A consultant may write production code; a software engineer may work directly with users; an RPA developer may already own enterprise deployments. Some organizations distribute FDE responsibilities among several people.

I would assess the actual scope of a role by asking who builds the software, who has deployment responsibility, who works with the users and what evidence determines success.

## 4. Follow the engineering delivery lifecycle

An FDE must often work across the lifecycle rather than treat each stage as a handoff to a different team.

```mermaid
flowchart LR
    A[Understand customer workflow] --> B[Validate technical environment]
    B --> C[Build a small end-to-end slice]
    C --> D[Evaluate against agreed outcomes]
    D --> E[Deploy within approved boundaries]
    E --> F[Observe usage and operational failures]
    F --> G[Improve solution and transfer ownership]
    F --> H[Product and platform feedback]
    H --> C
    D -->|Evidence insufficient| B
```

This is my proposed representation of the delivery loop, not an industry-standard lifecycle. Deployment depends on approvals and evidence, and feedback can return the team to earlier stages.

| Stage | What an FDE may do | Evidence of progress |
|---|---|---|
| Discovery | Observe real work, clarify the problem and agree constraints | Validated problem statement and delivery scope |
| Technical investigation | Inspect approved interfaces, identity and data dependencies | Reproduced integration behaviour and documented blockers |
| Engineering | Build, review and test an end-to-end slice | Working code, test results and architecture decisions |
| Validation | Compare behaviour with requirements and representative examples | Evaluation evidence, known limitations and unresolved risks |
| Controlled deployment | Work with customer operations and release authorities | Approved release scope, deployment evidence and recovery plan |
| Adoption and improvement | Observe workflow usage, diagnose friction and refine implementation | User feedback, issue resolution and measured operational outcomes |
| Ownership transfer | Enable the designated teams to operate and maintain the system | Runbook, training, support agreement and maintained code |
| Product feedback | Distinguish local needs from repeatable platform gaps | Reproducible issue, proposed improvement or reusable component |

I explored discovery and requirements in detail in [How to Define Requirements for an AI Agent](./define-ai-agent-requirements.md). Here, the key point is that an agreed specification is the beginning of delivery, not its conclusion.

## 5. A day in the life of an FDE

Consider a fictional engagement at a distribution company. An operations team wants assistance investigating orders that may miss their promised delivery date.

The first working prototype combines order status, shipment events and a model-generated recommendation for a planner. It uses synthetic records and has no authority to contact customers or change orders.

Here is an illustrative working day during technical validation. It is not a record of my own engagement or a universal FDE schedule.

| Activity | What happens | Engineering output |
|---|---|---|
| Review user feedback | Planners explain that a dispatched order is not necessarily in transit | Revised interpretation rule and a new acceptance case |
| Reproduce a technical problem | Shipment records omit an estimated delivery timestamp for some valid orders | Minimal reproducible fixture and interface question |
| Work with integration engineers | Establish whether the missing field means unknown, not applicable or delayed availability | Updated mapping decision and response contract |
| Implement a small change | Separate dispatch status from carrier movement and preserve unknown dates | Code change, unit tests and reviewed failure paths |
| Demonstrate the revised behaviour | Show both an answerable order and a case requiring manual investigation | User feedback and acceptance evidence |
| Coordinate with the product team | Explain why explicit missing-value states matter in more than one workflow | Reusable adapter suggestion or platform issue |
| Review operational readiness | Confirm who handles unresolved cases and what remains blocked | Updated decision log, owner and next authorized step |

Notice that the engineer has not spent the entire day in meetings or writing code in isolation. Technical investigation, implementation and communication inform each other.

The outcome of the day is not a production release. It is a better understood problem, a reviewed change and clearer evidence about readiness.

## 6. Make technical judgment visible

An FDE should be able to explain why a particular engineering decision fits the customer's environment.

Suppose the fictional prototype encounters three deployment constraints.

| Constraint | Possible response | What I would investigate |
|---|---|---|
| Shipment information updates asynchronously | Expose source timestamps and mark unavailable information explicitly | Whether the system can distinguish late data from a confirmed business status |
| Customer identities cannot access every order | Bind the authenticated identity and permitted resource scope before retrieval | Whether authorization is enforced by trusted services rather than a model instruction |
| The model occasionally produces an unsupported delivery estimate | Constrain outputs, preserve evidence references and route uncertainty to a planner | Whether a deterministic status summary is a better baseline |

I would not solve every constraint by introducing a new agent, model or orchestration layer. Sometimes a data contract or a small deterministic service is the most useful improvement.

This is where an experienced automation developer may have an advantage: understanding operational exceptions and enterprise constraints helps an engineer ask better technical questions. It does not remove the need to demonstrate modern software engineering competence.

## 7. Work across customer and product teams

A useful distinction in FDE work is between a customer-specific implementation and a repeatable product capability.

Imagine that the shipment interface exposes missing timestamps inconsistently.

I would first isolate the problem with approved synthetic or redacted fixtures. Then I would determine whether the underlying cause is specific to one customer's connector, a shared platform limitation or an incorrect assumption in the application.

| Finding | Appropriate engineering response |
|---|---|
| Customer-specific field mapping | Keep the mapping in a documented adapter or configuration |
| Repeated connector failure pattern | Propose a reusable validation or adapter component |
| Platform cannot represent an unknown status | Raise a reproducible product gap and agree an interim safe boundary |
| Business requirement varies by organization | Preserve configuration and policy ownership rather than hard-code a universal rule |

The product feedback should contain the affected capability, a minimal reproduction, expected and actual behaviour, impact, workaround and evidence. Confidential customer content must not be copied into a public issue or shared across engagements without permission.

The purpose is not to turn every customer request into a core product feature. It is to help the organization learn which problems are genuinely repeatable.

## 8. Understand the engineering depth required

The FDE role should not be mistaken for a low-code route around software engineering.

I would expect a practitioner to develop the following capabilities, with depth appropriate to the actual role.

| Capability | What I would expect to demonstrate |
|---|---|
| Software engineering | Write understandable code, handle failures, use Git and review changes |
| Integration engineering | Work with APIs, authentication, data models, contracts and mocked dependencies |
| AI engineering | Select an appropriate model interaction pattern, handle structured outputs and implement constrained tools |
| Evaluation and debugging | Reproduce incorrect behaviour, compare alternatives and investigate traces |
| Deployment engineering | Package an application, configure environments, understand CI/CD, observability and rollback |
| Security and governance | Protect data, enforce permissions and distinguish recommendation from delegated action |
| Customer collaboration | Explain technical trade-offs to users and engineers, manage scope and make unresolved decisions visible |
| Operational ownership | Establish support responsibilities, handover evidence and feedback loops |

Frameworks, model providers and deployment platforms may vary. Understanding why a system behaves as it does matters more than collecting tool names.

The [RPA-to-Agentic AI skills map](./rpa-agentic-ai-skills.md) provides a more detailed learning pathway. The emphasis here is on combining those capabilities in a customer delivery context.

## 9. Measure outcomes rather than activity

An FDE should be able to connect engineering progress to evidence of usefulness. I would distinguish three kinds of measures.

| Measure type | Example |
|---|---|
| Engineering reliability | Percentage of eligible cases with valid outputs; failures by dependency; unresolved critical defects |
| Operational usefulness | Reviewed recommendations that help a planner resolve a case; active investigation time including corrections |
| Adoption and durability | Eligible cases using the solution; trained operators able to resolve routine incidents; support work required |

For the fictional distribution engagement, I would not claim that a faster prototype has delivered savings. A real comparison would need a defined baseline, comparable case population, agreed quality criteria, reviewer effort and a named benefit owner.

The FDE can help establish this evidence, but does not replace the business owner, control owner or release authority. They remain accountable for their respective decisions.

A successful demonstration and a successful deployment are different milestones.

## 10. Build a credible transition from RPA to FDE

I would translate existing automation experience into evidence rather than simply change the job title on a CV.

| Existing experience | FDE-oriented evidence to develop |
|---|---|
| Built an automation for an enterprise process | Explain the original business outcome, alternatives considered and why the implementation fit |
| Worked with business analysts and users | Show how a technical decision changed after user feedback |
| Integrated systems through a bot or connector | Build and test an API integration with explicit data and permission boundaries |
| Resolved bot failures in production | Demonstrate a reproducible failure, diagnosis, correction and regression test |
| Delivered an automation to operations | Produce a deployment checklist, runbook and support ownership agreement |
| Created reusable automation components | Show how an implementation-specific requirement became a documented reusable pattern |

These are opportunities to extend existing strengths, not guarantees that every RPA professional is ready for a particular FDE position.

I would use a small portfolio project to demonstrate an end-to-end engineering slice. Include a fictional customer problem, working implementation, contract tests, an architecture decision, documented limitations, a short user-facing demonstration and an operational handover plan.

Label simulated customer feedback and synthetic metrics accurately. A learning project is evidence of engineering practice, not evidence of commercial customer deployment.

## 11. Ask the right questions before choosing an FDE opportunity

Since the role varies, I would evaluate an actual job description using questions like these.

| Question | Why it matters |
|---|---|
| Will I build and review production code? | Establish whether the position is genuinely hands-on engineering |
| Who owns technical deployment and support? | Understand the responsibility after the demonstration |
| How closely will I work with users and customer engineers? | Clarify the nature of the forward deployment |
| Is the focus product integration, bespoke applications or infrastructure? | Identify the required engineering depth |
| How are customer outcomes measured? | Understand the difference between activity and value |
| What travel, incident coverage and parallel engagements are expected? | Assess the practical working conditions |
| How are customer-specific changes maintained? | Understand code ownership and the relationship with core product teams |
| What experience and proficiency are required? | Compare the specific role with demonstrable skills, not its title alone |

These questions are equally useful to an enterprise building its own FDE capability. A new job title does not create a delivery model unless teams understand their boundaries, dependencies and responsibilities.

## My perspective

I believe the transition from RPA to Agentic AI Engineering should expand an engineer's capacity to solve problems, not merely replace one toolset with another.

Forward Deployed Engineering adds another dimension: the ability to take that engineering capability into the environment where a problem exists, collaborate with the people affected and establish whether the solution actually improves their work.

The most valuable demonstration is not an agent that looks impressive in isolation. It is a well-understood solution that works within its boundaries, is supported by evidence and can be operated by the teams responsible for it.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [What Skills Do RPA Developers Need for Agentic AI?](./rpa-agentic-ai-skills.md)
- [How to Define Requirements for an AI Agent](./define-ai-agent-requirements.md)
- [How to Design Your First AI Agent](./design-your-first-ai-agent.md)
- [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md)

## Further reading

- [OpenAI: Forward Deployed Engineer role description](https://openai.com/careers/forward-deployed-engineer-%28fde%29-sf-san-francisco/)
- [Palantir: Forward Deployed Software Engineer role description](https://jobs.lever.co/palantir/5168e8fd-fec1-4fea-b7a1-81bdaea65850)
- [Accenture: Forward Deployed Engineer role description](https://www.accenture.com/in-en/careers/jobdetails?id=R00344052_en)

The employer descriptions inform the discussion of role responsibilities. The comparisons, lifecycle and career evidence suggestions are my proposed synthesis. The distribution company, working day and technical decisions are fictional teaching examples, not reports of actual customer delivery.

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

[Back to the repository](./README.md)
