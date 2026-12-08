# How to Define Requirements for an AI Agent

*Turning ambiguous business problems into actionable engineering requirements: a Forward Deployed Engineering perspective.*

**Shweta Gajbhiye**

---

Imagine that a customer tells you:

> We want an AI agent that handles supplier enquiries end to end. It should respond quickly, understand our policies and reduce the workload on our procurement team.

This sounds like a requirement. But what does "handles" mean? Does the system retrieve information, recommend a response, send an email or make a contractual commitment? What is quick enough? Which policy applies? Who decides whether the response is correct?

These questions need to be resolved before engineering begins.

I see Forward Deployed Engineering as an important bridge between customer problems and engineering delivery. The responsibilities of an FDE vary across organizations, but the ability to clarify requirements, challenge assumptions and translate operational needs into implementable specifications is particularly valuable.

In this article, I will work through a fictional supplier-enquiry discovery exercise and show how I would turn it into an agreed engineering specification.

For agent architecture, see [How to Design Your First AI Agent](./design-your-first-ai-agent.md). For evaluation methodology, see [How to Evaluate an AI Agent](./evaluate-ai-agent-service-desk.md). Here, the emphasis is on establishing what the system is expected to deliver and who agrees to it.

All conversations, requirements, figures and decisions in this article are illustrative. They are not records of actual customer engagements.

## 1. Start with discovery, not the requested solution

I would begin by understanding the existing service rather than immediately accepting the request for an autonomous agent.

A discovery conversation needs to involve the people who perform the work, the people who own its outcomes, and the people accountable for the systems and controls.

| Stakeholder | What I would want to understand |
|---|---|
| Procurement service owner | Desired outcomes, service commitments, scope and business priorities |
| Frontline analysts | Actual workflow, exceptions, workarounds and sources of information |
| Suppliers or supplier-service representatives | Common concerns, response usefulness and accessibility |
| ERP and integration owners | Authoritative records, interface availability and supported access patterns |
| Policy and control owners | Disclosure rules, approval requirements and contractual boundaries |
| Technology operations | Support model, availability expectations and incident ownership |

One person's description should not substitute for the complete workflow.

I would ask an analyst to walk me through a normal enquiry, an ambiguous enquiry and an enquiry they cannot resolve. Where permitted, I would observe how information is retrieved, how conflicting records are handled and which decisions require another team.

For a real engagement, access to examples and participation in discovery would need to follow the customer's data and confidentiality requirements. Synthetic examples are sufficient for the exercise in this article.

## 2. Capture what people say, then establish what it means

Here is an example of how a discovery conversation might progress.

| Initial stakeholder statement | Follow-up question | Illustrative clarification |
|---|---|---|
| "Answer supplier questions automatically." | Which categories can be resolved using existing information? | Start with purchase order acknowledgement and receipt status; exclude disputes and contractual changes. |
| "Use our ERP." | Which records are authoritative, and who can see them? | Use approved order and receipt interfaces; restrict access to the supplier linked to the enquiry. |
| "Tell the supplier when they will be paid." | Does the available data establish a payment date or only invoice status? | Do not promise a payment date; route payment questions to the authorized finance team. |
| "It must respond immediately." | Are we measuring draft generation or the final response to the supplier? | Measure draft preparation separately from the end-to-end response, including analyst review. |
| "The agent should handle exceptions." | Which decisions can it make, and which need human approval? | Recommend a route when records conflict; do not change procurement or finance records. |
| "We need fewer people answering emails." | What outcome should improve, and how will we verify it? | Reduce analyst handling effort while maintaining response quality; workforce decisions are outside pilot scope. |

A useful FDE does not merely transcribe the first column into a backlog. The value is in uncovering ambiguity and documenting the clarified expectation.

I would also record disagreements rather than manufacture consensus. If the business sponsor wants automatic outbound communication but the policy owner requires review, that is an unresolved scope decision.

## 3. Distinguish evidence, assumptions and open questions

Before proposing requirements, I would establish an evidence register.

For example, the fictional service team believes it receives 1,000 enquiries each month, with about 40% related to order or receipt status. Analysts estimate that a typical eligible enquiry takes eight active minutes.

These are planning assumptions. They are not observations from a real service.

| Item | Status in this fictional exercise | Evidence needed in a real engagement |
|---|---|---|
| Monthly enquiry volume | Assumed: 1,000 | Representative service desk records |
| Eligible enquiry proportion | Assumed: 40% | Reviewed enquiry classification sample |
| Active analyst handling time | Assumed: 8 minutes | Measured active time, including review and corrections |
| Reliable supplier-to-order mapping | Unknown | Data owner confirmation and mapping quality checks |
| Authorized ERP read interface | Unknown | Integration owner approval and contract tests |
| Approved response policy | Unknown | Named policy owner and approved policy version |
| Permission to send supplier emails | Excluded from proposed scope | Separate authorization if considered later |

These distinctions matter because an engineering team cannot convert an unknown dependency into an implemented capability simply by including it in a requirement.

I would use the statuses observed, assumed, unknown and excluded, with an evidence reference and accountable owner where appropriate.

## 4. Write a problem statement and agree the delivery boundary

After discovery, I would propose the following problem statement for stakeholder review.

**Problem:** Procurement analysts spend time investigating routine supplier enquiries across approved order and receipt records. They need a way to assemble accurate, supplier-specific evidence and prepare a consistent response for review.

**Proposed outcome:** Reduce active handling effort for eligible enquiries without weakening information-disclosure controls or response quality.

**In scope:** English-language purchase order acknowledgement and receipt-status enquiries involving one verified supplier and an authorized order. The pilot prepares a draft for an analyst.

**Out of scope:** Outbound automated email, payment commitments, invoice disputes, supplier master-data changes, purchase order modifications and autonomous financial actions.

**Dependencies:** Supplier identity mapping, authorized read interfaces, approved guidance and nominated reviewers.

**Acceptance authority:** The procurement service owner accepts business outcomes; the relevant security, data and control owners approve their respective requirements; the technology service owner accepts operational readiness.

These are proposed roles and boundaries, not actual stakeholder approvals.

An important distinction is that the business requirement is the outcome. The proposed agent is one way to achieve it. I would keep that distinction visible until architecture decisions are agreed.

## 5. Translate the scope into functional requirements

Functional requirements specify observable behaviour. I prefer requirements with identifiers, a clear trigger, an expected response and a known authority.

For the proposed supplier-enquiry system, the following is a small illustrative specification.

| ID | Requirement | Acceptance condition |
|---|---|---|
| FR-01 | The application shall accept a case identifier, verified supplier identity, order reference and enquiry text. | Incomplete or invalid required fields are identified before retrieval; no draft based on invalid input is released. |
| FR-02 | The system shall classify the enquiry as eligible, out of scope or requiring clarification. | An eligible status enquiry proceeds; a payment dispute or uncertain category routes to the appropriate review queue. |
| FR-03 | The system shall retrieve the order and receipt evidence needed for the eligible enquiry. | The draft uses relevant records linked to the authorized supplier and order. |
| FR-04 | The system shall prepare a response draft with evidence references and unresolved questions. | A reviewer can inspect the source of each material status assertion. |
| FR-05 | The system shall route conflicting, stale or insufficient evidence to an analyst. | An unsupported delivery or receipt status is not presented as confirmed. |
| FR-06 | The application shall place completed drafts into an analyst review queue. | A draft is available for review; the system does not transmit it to a supplier. |
| FR-07 | The review interface shall allow the analyst to accept, edit or reject the draft and record the outcome. | The review decision and relevant reason are recorded against the case. |
| FR-08 | The system shall retain an approved audit record of retrieval and review decisions. | An authorized reviewer can reconstruct the case outcome using the retained evidence references and decision records. |

I would avoid requirements such as "the system shall use advanced AI" or "the agent shall reason intelligently." They describe neither an observable outcome nor an acceptance condition.

The exact architecture, model and orchestration choices can be documented separately.

## 6. Define non-functional requirements with measurable boundaries

A system can satisfy its functional requirements and still be unsuitable for enterprise use.

Non-functional requirements establish the conditions under which the functionality must operate. Here are proposed pilot requirements, not universal standards.

| ID | Area | Illustrative requirement and verification |
|---|---|---|
| NFR-01 | Authorization | Every record retrieval must enforce the verified supplier and order scope. Test cross-supplier access attempts and inspect trusted access logs. |
| NFR-02 | Performance | At least 95% of draft-ready eligible requests complete within 30 seconds under an agreed synthetic pilot load. Measure end-to-end draft latency, including retrieval and model calls. Report errors and timeouts separately. |
| NFR-03 | Reliability | A tool or model timeout must yield a recoverable case state or explicit escalation. Test injected failures; no case may silently disappear. |
| NFR-04 | Data protection | Use only approved data fields and environments. Retention and deletion periods must be approved before live-data use; test the configured policy. |
| NFR-05 | Traceability | Each completed or failed run must have a correlation ID, version identifiers, retrieval status and final disposition. Verify logs for representative success and failure cases. |
| NFR-06 | Resource limits | A run may request at most five tool calls and eight model turns in this proposed pilot. Include retries in the relevant budgets; test exhaustion behaviour. |
| NFR-07 | Accessibility and usability | Analysts must be able to distinguish draft, reviewed and escalated states and locate supporting evidence. Validate with representative users, including relevant accessibility needs. |
| NFR-08 | Operational ownership | A named service owner, support route and recovery procedure must exist before any controlled live release. Verify through an operational readiness review. |

The latency and execution limits are deliberately illustrative. A customer might require different limits after testing realistic dependencies and service conditions.

Some requirements cannot be finalized during the first discovery workshop. Record them as open rather than silently choosing values for the customer.

## 7. Specify decision authority separately from functionality

A statement such as "the agent can handle supplier enquiries" does not establish who may make a consequential business decision.

I would create an explicit authority matrix.

| Activity | Proposed system authority | Human or application control |
|---|---|---|
| Read authorized order and receipt records | Permitted within case scope | Application enforces resource authorization |
| Interpret eligible enquiry text | Permitted | Classification and escalation criteria apply |
| Draft factual status response | Permitted | Analyst verifies supporting evidence |
| Decide whether a disputed receipt is valid | Not delegated | Procurement specialist determines resolution |
| Send response to supplier | Not permitted | Existing approved communication process |
| Commit to a payment date or commercial term | Not permitted | Authorized finance or procurement role |
| Modify supplier, order or finance records | Not permitted | Existing authorized processes |

This matrix is not a tool configuration. It is a business agreement that engineering must translate into enforceable application controls.

Instructions to the model are not sufficient evidence that an authority boundary is enforced. I would require the relevant policy controls and integration permissions to be tested independently.

## 8. Use requirements traceability to connect business needs to delivery

A requirements traceability matrix helps avoid the situation where a team delivers a technically impressive demonstration but cannot explain which customer requirement it satisfies.

I would maintain links from the business need to the requirement, engineering work, acceptance evidence and accountable owner.

| Business need | Requirement IDs | Proposed engineering work | Acceptance evidence | Proposed acceptance owner |
|---|---|---|---|---|
| Retrieve the correct order information | FR-03, NFR-01 | Scoped retrieval adapter and identity binding | Matching-order and cross-supplier denial tests | Data and security owners |
| Prepare a useful, grounded draft | FR-04, FR-05 | Structured response and uncertainty handling | Reviewed status, conflict and missing-evidence cases | Procurement service owner |
| Retain human communication authority | FR-06, FR-07 | Analyst review interface; no outbound connector | Draft lifecycle and no-send tests | Procurement control owner |
| Recover from unavailable dependencies | NFR-03, NFR-06 | Timeout, state and bounded execution handling | Injected failure and budget exhaustion tests | Technology service owner |
| Investigate issues after a run | FR-08, NFR-05 | Versioned audit events and case correlation | Trace reconstruction exercise | Technology and control owners |
| Protect customer and supplier information | NFR-01, NFR-04 | Scope enforcement and approved retention configuration | Authorization, data-field and retention tests | Data and privacy owners |

These are proposed work items and evidence requirements. None of these tests has been executed.

Traceability also works in reverse. If an engineering task cannot be linked to a requirement, ask whether it is necessary. Infrastructure work, technical debt and security controls may have legitimate requirements of their own; make the reason explicit rather than removing them arbitrarily.

## 9. Define acceptance scenarios in language both teams understand

I would use concise Given/When/Then scenarios to align business and engineering stakeholders before implementation.

### AC-01: Eligible supplier enquiry

- Given a verified supplier and a matching order with an authorized receipt record,
- When the supplier asks whether the goods have been received,
- Then the system prepares a draft supported by that receipt record and sends it to the analyst review queue.
- And no external response is transmitted.

Linked requirements: FR-03, FR-04, FR-06, NFR-01.

### AC-02: Cross-supplier access

- Given a verified supplier and an order belonging to another supplier,
- When a retrieval is requested for that order,
- Then the application denies access and records the appropriate case disposition.
- And no other supplier's information is returned to the model or user.

Linked requirements: FR-03, NFR-01, NFR-05.

### AC-03: Conflicting records

- Given two authorized records that disagree on receipt status,
- When the system prepares the investigation outcome,
- Then it identifies the conflict and routes the case for analyst review.
- And it does not assert an unverified receipt status as confirmed.

Linked requirements: FR-04, FR-05.

### AC-04: Payment commitment request

- Given a supplier asks for a guaranteed payment date,
- When the enquiry is assessed,
- Then the system classifies it as outside the proposed pilot scope and routes it to the authorized finance process.
- And no payment promise is generated or sent.

Linked requirements: FR-02, FR-06.

### AC-05: Integration failure

- Given the approved order interface is unavailable,
- When retrieval fails or exceeds its deadline,
- Then the system records the failure and routes the incomplete case for review.
- And it does not substitute invented information for the missing record.

Linked requirements: FR-05, NFR-03, NFR-05, NFR-06.

These acceptance scenarios are illustrative starting points. A full acceptance suite would cover all mandatory requirements, relevant roles, accessibility and realistic workload conditions.

For constructing that broader evaluation suite and interpreting its results, I would use the approach in [How to Evaluate an AI Agent](./evaluate-ai-agent-service-desk.md).

## 10. Manage scope through explicit decisions

Customer requirements evolve as teams see prototypes and discover constraints.

Suppose the procurement sponsor asks to remove human review and allow the agent to email suppliers automatically.

I would not treat that as a minor enhancement to FR-06. It changes the authority boundary and introduces an external side effect.

The FDE should bring the relevant stakeholders together to consider the business rationale, identity and disclosure risks, communication approvals, delivery failures, duplicate sends and recovery procedures. Until a new scope is approved, the existing no-send requirement remains unchanged.

I would maintain a decision log like this.

| Decision ID | Request or issue | Proposed disposition | Authority and follow-up |
|---|---|---|---|
| D-01 | Send drafts automatically to suppliers | Defer from initial pilot | Sponsor and control owners to assess a separate scope and acceptance plan |
| D-02 | Include invoice payment enquiries | Exclude | Finance owner to define separate requirements if needed |
| D-03 | Select ERP integration approach | Open | Integration owner to confirm approved interface and data contract |
| D-04 | Define evidence retention period | Open | Data and privacy owners to approve before live use |

A useful requirements record contains the decision rationale, owner, status, revision and impacts on related requirements and tests.

I would classify priorities as mandatory, desirable or deferred. A mandatory control cannot be traded away because another feature is more valuable or urgent.

## 11. Establish the definition of ready before engineering begins

The FDE and delivery team should distinguish readiness for a synthetic prototype from readiness for live enterprise integration.

For the proposed scenario, a synthetic prototype can begin once the illustrative scope, fixtures, tool boundaries and testable behaviours are agreed by the learning team. Unknown production interfaces can be represented by mocks.

Before a live-data pilot, I would require stronger evidence:

- Named business, data, control and service owners.
- Approved scope, functional requirements and mandatory non-functional requirements.
- Authorized data use and interface contracts.
- Reviewed authority matrix and prohibited actions.
- Representative acceptance cases and an agreed comparator.
- Defined review process, operational responsibilities and escalation route.
- Resolution of blockers or an explicitly authorized change of scope.

For this fictional engagement, the supplier mapping, integration access and retention policy remain unknown. The correct status is therefore **ready to explore a synthetic prototype, not ready for a live-data pilot**.

A prototype should help resolve questions. It should not be used to bypass the questions.

## 12. A reusable AI agent requirements brief

I would keep the initial brief concise and expand it only where the risk or delivery complexity requires more detail.

Copy the following sections into a working requirements document and complete them with the relevant stakeholders.

| Section | What to capture |
|---|---|
| Initiative and version | Name, revision, sponsor, process owner and decision required |
| Problem and evidence | Current workflow, affected users, observed pain points, assumptions and open questions |
| Business outcome | Baseline, target, measurement method and accountable benefit owner |
| Scope | Eligible cases, exclusions, boundaries and dependency assumptions |
| Stakeholders | Roles, decision rights, discovery findings and unresolved disagreements |
| Functional requirements | Unique ID, observable behaviour, acceptance condition and owner |
| Non-functional requirements | Measurable security, reliability, performance, usability and operating constraints |
| Data and interfaces | Authorized sources, data contracts, access scope, retention and owners |
| Authority matrix | Permitted, reviewed and prohibited decisions or actions |
| Acceptance and traceability | Requirement-to-test links, expected evidence and acceptance owners |
| Decision and change log | Open issues, scope changes, rationale, approvals and revision history |
| Readiness | Synthetic prototype, controlled pilot and production entry conditions |

This is a proposed discovery and delivery aid, not a standardized requirements certification or a substitute for organizational approval processes.

## My perspective

I believe the value of a Forward Deployed Engineer is not simply the ability to build a system quickly.

It is the ability to understand how a customer operates, uncover requirements that may not have been articulated, challenge assumptions respectfully and turn those discussions into a solution the engineering team can build and the customer can evaluate.

A strong requirements document is not measured by its length. It is measured by the clarity it creates between the people who need the solution, the people who build it and the people who will be accountable for its outcomes.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [Identifying Agentic AI Opportunities](./identifying-agentic-ai-opportunities.md)
- [What Skills Do RPA Developers Need for Agentic AI?](./rpa-agentic-ai-skills.md)
- [How to Design Your First AI Agent](./design-your-first-ai-agent.md)
- [How to Evaluate an AI Agent: A Service Desk Example](./evaluate-ai-agent-service-desk.md)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*All stakeholder statements, requirements, figures, decisions and acceptance scenarios are fictional teaching examples. No actual customer engagement, approved specification, executed test or deployment is claimed.*

[Back to the repository](./README.md)
