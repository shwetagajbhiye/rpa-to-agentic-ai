# How to Validate Enterprise Integrations Before Building an AI Agent

*Before an AI agent can reason reliably, it needs reliable access to enterprise data.*

**Shweta Gajbhiye**

---

An agent may generate an excellent explanation of an order delay. But what if the shipment record it used belongs to another region, the estimated delivery time is missing or the last carrier event is four hours old?

These are not problems I would try to solve with a better prompt.

They are integration problems. I would establish the behaviour of the underlying interfaces, the meaning of their data and the authorization boundary before introducing model-driven investigation.

In [How a Forward Deployed Engineer Takes an AI Prototype to an Enterprise Pilot](./fde-prototype-to-enterprise-pilot.md), I described a fictional distribution company whose operations planners investigate orders at risk of missing their promised delivery dates. This article turns its order and shipment integration challenges into a runnable engineering exercise.

The implementation uses Python's standard library, synthetic records and a local mock HTTP service. It makes real HTTP requests over loopback, without accessing an enterprise system or calling a model. Nineteen automated tests were executed locally.

## 1. Start with the integration contract, not the agent framework

For this example, the application needs two read-only interfaces.

| Interface | Expected response | Why it matters |
|---|---|---|
| GET /v1/orders/{order_id} | Order identity, region, dispatch state and promised delivery time | Establish the order and its commitment |
| GET /v1/shipments/{order_id} | Linked order identity, region, movement state, event timestamp and optional ETA | Establish current carrier evidence |

These endpoint paths and field definitions are fictional. They are not the interface specifications of a real ERP or carrier.

Before connecting to a customer's actual interfaces, I would ask the integration owner to confirm:

- The authoritative system, endpoint version and approved environment.
- The service identity, permitted operations and resource-level authorization.
- Field types, units, enumeration values and the meaning of missing or null fields.
- How source timestamps differ from API response timestamps.
- Documented error responses, quotas, latency, pagination and retry policies.
- Data retention, logging restrictions and the owner responsible for interface changes.

An OpenAPI document or JSON Schema can help describe structure. It does not by itself establish business semantics, identity enforcement or the observed behaviour of an integration.

The compact teaching contract here is implemented through explicit Python checks. In production I would validate an agreed machine-readable interface specification where available and test it with the provider.

## 2. Design a boundary between enterprise APIs and the investigation

I would expose a narrow, application-owned capability to an agent rather than give it a general-purpose HTTP client.

```mermaid
%%{init: {"themeVariables": {"fontSize": "16px"}}}%%
flowchart TD
    A["Verified case and<br/>caller scope"] --> B["Application-owned<br/>investigation adapter"]
    B --> C["Order read endpoint"]
    B --> D["Shipment read endpoint"]
    C --> E["Identity and field<br/>validation"]
    D --> E
    E --> F["Canonical evidence<br/>and freshness decision"]
    F --> G["Fixed summary or<br/>bounded agent"]
    E --> H["Typed integration error"]
    H --> I["Controlled review<br/>or escalation"]
```

The implemented example covers the application scope checks, HTTP reads, response validation, canonical evidence and typed errors. The agent, review system and broader identity infrastructure are proposed downstream components.

The two read endpoints share a small transport, LocalReadAPI. The investigate function coordinates the order and shipment reads, validates their identities and maps the results into a frozen Evidence dataclass. It does not expose URLs, credentials or arbitrary request methods as model-controlled parameters.

The transport connects only to 127.0.0.1 and accepts the two fixed resource names and the synthetic order identifier pattern. It does not follow redirects, perform retries or offer write operations. This restriction is appropriate for the exercise, not a reusable production transport for arbitrary enterprise endpoints.

## 3. Map source data into a canonical model

Different enterprise systems often use different names and representations for related concepts. The investigation component should not have to understand every source's naming convention.

| Source | Source field | Canonical field or validation |
|---|---|---|
| Order API | orderNumber | order_id; must match the requested order |
| Order API | regionCode | Must match trusted application region |
| Order API | dispatchState | order_status; DISPATCHED is the supported state |
| Order API | promiseUtc | promised_at; offset-aware datetime |
| Shipment API | linkedOrder | Must match the requested order |
| Shipment API | region | Must match trusted application region |
| Shipment API | movement | carrier_status; known enumeration or explicit null |
| Shipment API | eventUtc | observed_at; offset-aware source-event timestamp |
| Shipment API | etaUtc | eta; offset-aware datetime or unknown |

The adapter also derives evidence_state and disposition. Those are application decisions, not fields returned by the source or guesses made by the model.

The canonical model deliberately supports only dispatched orders in this exercise. Other order states are rejected rather than silently mapped to the nearest known value. An actual implementation would expand that enumeration only after agreeing its semantics with the source owner.

The timestamp parser uses Python's ISO-format parsing and requires an offset. It is not a comprehensive RFC 3339 validator. The demonstration handles the agreed fixture format and compares timezone-aware datetimes rather than comparing strings.

## 4. Enforce access before retrieving evidence

Suppose a planner is authorized to investigate O-401 through O-404 in the NORTH region. O-405 belongs to SOUTH.

The implementation uses three distinct checks:

1. The trusted application context supplies the permitted order identifiers. An out-of-scope order is denied before any HTTP request.
2. The mock provider validates a synthetic bearer token and enforces the NORTH region restriction.
3. The adapter checks that the response identity and region match the requested resource and trusted scope before returning evidence. It validates the order before requesting shipment data.

These checks are complementary. A model-generated order identifier must not be treated as authorization.

The local token and Scope object are teaching substitutes for authenticated context. They must not be accepted as arbitrary client-supplied permissions in a real application. The mock service enforces region scope, not a comprehensive per-user, per-order authorization policy. In production, the provider should enforce the required resource-level permissions independently of application-side checks.

Response matching is defense in depth. If a provider sends an unauthorized record to an adapter, rejecting it afterwards does not undo that disclosure. I would require authorization at the provider before data is returned.

## 5. Distinguish unknown, stale and invalid data

The earlier distribution example contained four cases. I have reused those records and added O-405 to exercise cross-region authorization.

The fixture clock is 1 June 2026 at 10:00 UTC. All timestamps are invented teaching inputs. The proposed freshness rule treats evidence older than two hours as stale; evidence exactly two hours old remains within the limit.

| Order | Carrier evidence | Source-event age | Carrier ETA relative to promise | Canonical result |
|---|---|---:|---|---|
| O-401 | IN_TRANSIT | 15 min | 4 hours earlier | AVAILABLE; ETA_WITHIN_PROMISE |
| O-402 | Movement unconfirmed; ETA omitted | 10 min | Unknown | UNKNOWN; REVIEW_REQUIRED |
| O-403 | IN_TRANSIT | 4 hours | 2 hours earlier, but stale | STALE; REVIEW_REQUIRED |
| O-404 | WEATHER_DELAY | 20 min | 16 hours later | AVAILABLE; REVIEW_REQUIRED |
| O-405 | SOUTH region | Not retrieved | Not assessed | ACCESS_DENIED |

ETA_WITHIN_PROMISE does not mean delivery is guaranteed. It describes how the available carrier estimate compares with the promised delivery time under the narrow teaching rule.

The distinction between an optional ETA and a required movement field is intentional. An omitted or null ETA means unknown in this example. An explicitly null movement value also means unknown, while an omitted movement field is a contract violation. An unknown movement enumeration, invalid timestamp or mismatched identity is rejected.

I would also reject a source-event timestamp later than the trusted evaluation clock. Real systems need an agreed policy for clock skew, event ordering, freshness and source latency.

For UNKNOWN and STALE records, the implementation suppresses the carrier status and ETA in its returned recommendation view. The order status and source-event timestamp remain available. A production investigation may preserve historical observations with explicit labels and access-controlled provenance, but must not represent them as current facts.

If a lookup fails entirely, the adapter raises a typed IntegrationError instead of returning a successful Evidence object with invented values.

## 6. Implement predictable dependency failure semantics

The HTTP response is not automatically trusted because the status is 200.

The transport checks the content type, limits the response body to 65,536 bytes, parses JSON and requires an object. The adapter checks the required fields, identity, supported states and timestamps before accepting an evidence result.

| Observed condition | Error code | Proposed caller responsibility |
|---|---|---|
| HTTP 401 | AUTHENTICATION_FAILED | Refer identity or credential issue to owner |
| HTTP 403 | ACCESS_DENIED | Stop denied investigation |
| HTTP 404 | RECORD_NOT_FOUND | Preserve missing-record condition; do not infer delivery status |
| HTTP 429 | RATE_LIMITED | Respect provider policy and decide whether later recovery is permitted |
| Other non-200 response | UPSTREAM_ERROR | Record dependency failure and follow approved policy |
| Socket timeout | UPSTREAM_TIMEOUT | Preserve uncertainty and apply bounded recovery policy |
| Connection or HTTP protocol failure | UPSTREAM_UNAVAILABLE | Record dependency unavailable |
| Invalid body, unsupported field or timestamp | INVALID_CONTRACT | Stop interpretation and investigate interface |
| Body exceeds local limit | RESPONSE_TOO_LARGE | Reject rather than process oversized response |
| Returned order identity or region differs | SCOPE_MISMATCH | Stop and investigate potential scope violation |

This is an illustrative error vocabulary for the integration adapter. A real caller would map these trusted events into the approved exception management contract, where appropriate, without treating an adapter error as authority to retry. The previous [exception contract example](./building-exception-management-contract.md) is not imported or modified by this implementation.

The example sets a socket timeout and performs no automatic retries. A socket timeout is not a complete end-to-end deadline: a slowly streaming peer could exceed the desired total duration. A production adapter would enforce overall deadlines, retry budgets, safe rate-limit handling, transport security and suitable response parsing limits. It should also preserve safe diagnostic and correlation information without exposing credentials or sensitive response bodies.

## 7. Run the integration tests

The companion files are in [examples/distribution-integration](./examples/distribution-integration/README.md).

```text
examples/distribution-integration/
  adapter.py
  fixtures.json
  test_adapter.py
  README.md
```

From a local copy of the repository:

```bash
cd examples/distribution-integration
python -m unittest -v
```

Use Python 3.13 for the recorded environment. The implementation needs no third-party dependencies, API keys or internet connection during testing. It opens a temporary loopback HTTP server on an automatically allocated port.

The test harness uses the standard library's ThreadingHTTPServer and BaseHTTPRequestHandler to return synthetic order and shipment records. It can inject HTTP errors, delayed responses and invalid payloads.

The client actually sends HTTP GET requests and receives the resulting status, headers and body. This tests more of the integration boundary than directly mocking the Python read method. However, the server is a consumer-owned simulation, not an independently verified provider contract.

For a quick exercise, run the four business-case tests individually:

```bash
python -m unittest -v test_adapter.IntegrationTests.test_current_eta test_adapter.IntegrationTests.test_missing_eta test_adapter.IntegrationTests.test_stale_eta test_adapter.IntegrationTests.test_late_eta
```

Read the tests alongside adapter.py to see the mapping between fixture, request, response and assertion.

## 8. Executed contract validation evidence

The complete local suite was executed with Python 3.13.5. All nineteen test methods passed.

| Group | Executed test | Observed outcome |
|---|---|---|
| Evidence | Current ETA within promise | Pass |
| Evidence | Missing ETA and unconfirmed movement | Pass |
| Evidence | Stale ETA | Pass |
| Evidence | Late ETA and weather delay | Pass |
| Evidence | Exactly two-hour freshness boundary | Pass |
| Authorization | Out-of-scope order denied before network request | Pass |
| Authorization | Mock provider denies another region | Pass |
| Authorization | Incorrect returned order identity; no shipment request | Pass |
| Authorization | Incorrect shipment region | Pass |
| Request validation | Invalid identifier rejected before network request | Pass |
| Dependency | Invalid token produces authentication error | Pass |
| Dependency | Unknown record produces not-found error | Pass |
| Dependency | HTTP 429 produces rate-limit error without retry | Pass |
| Dependency | HTTP 503 produces upstream error | Pass |
| Contract | Invalid JSON rejected | Pass |
| Contract | Future event timestamp rejected | Pass |
| Contract | Missing required movement field rejected | Pass |
| Contract | Oversized response rejected | Pass |
| Dependency | Simulated response delay exceeds socket timeout | Pass |

Observed terminal output:

```text
Ran 19 tests in 0.577s

OK
```

The runtime is an observation, not a performance benchmark. The three tested source and fixture files were compared with their Git blob hashes after being committed. They match exactly; the hashes and reproduction instructions are recorded in the example README.

The suite is not exhaustive. For example, the HTTP content-type check and the null-ETA-only case warrant dedicated additional tests, as do connection interruption, partial responses and production time budgets. There has been no CI run, real ERP integration, model invocation, load test or penetration test.

## 9. Use an integration readiness checklist before a customer pilot

A mock-server test is a useful step, but I would not approve an enterprise integration solely on that basis.

| Readiness item | Evidence I would request from a real engagement | Teaching example |
|---|---|---|
| Provider interface and version | Approved specification and observed sandbox responses | Invented contract only |
| Identity and permissions | Approved service identity; real provider scope tests | Simulated local token and region |
| Data semantics | Source-owner agreement on field meanings, nulls and timestamps | Explicit fictional assumptions |
| Mapping and validation | Representative provider fixtures and contract regression results | Nineteen local tests pass |
| Failure recovery | Approved quotas, deadlines, error and retry policies; fault-injection evidence | Typed errors, socket timeout, no retry |
| Data protection | Approved transport, retention, logs, endpoint and data flow | Loopback HTTP with synthetic records only |
| Operations | Monitoring, escalation owner and interface-change process | Not implemented |
| Release approval | Named accountable owners accept evidence and residual risks | Not sought or obtained |

The correct decision for this exercise is **local integration behaviour demonstrated; enterprise integration readiness not established**.

Before introducing an agent, I would verify the deterministic integration layer independently, then expose only the necessary read operation to a bounded agent. The agent's recommendations would require a separate evaluation against representative evidence and human-reviewed outcomes.

If the fixed adapter and summary satisfy the user's needs, I would also consider stopping there.

## My perspective

A Forward Deployed Engineer does not begin every customer problem by choosing an agent framework.

Often the highest-value technical work is establishing the interface, validating access, resolving data semantics and ensuring that the rest of the application can distinguish a trustworthy observation from an unavailable or uncertain one.

For RPA developers, integration reliability and exception handling are familiar responsibilities. Moving into Agentic AI Engineering means expressing those responsibilities as testable software contracts and application-owned boundaries that an intelligent component can use safely.

I would rather give an agent a few dependable, well-understood tools than a large collection of interfaces whose behaviour nobody has established.

**Transform the workforce, not just the workflow.**

---

## Continue exploring

- [How a Forward Deployed Engineer Takes an AI Prototype to an Enterprise Pilot](./fde-prototype-to-enterprise-pilot.md)
- [What Does a Forward Deployed Engineer Actually Do?](./what-does-a-forward-deployed-engineer-do.md)
- [How to Design Your First AI Agent](./design-your-first-ai-agent.md)
- [Building an Exception Management Contract for AI Agents](./building-exception-management-contract.md)
- [Example source files and test instructions](./examples/distribution-integration/README.md)

## Further reading

- [Python http.client documentation](https://docs.python.org/3/library/http.client.html)
- [Python unittest documentation](https://docs.python.org/3/library/unittest.html)
- [Python http.server documentation](https://docs.python.org/3/library/http.server.html)

*Part of The Agentic Transition, an independent, vendor-neutral exploration of the future of enterprise automation.*

*The distribution records and API contract are synthetic. Nineteen local tests passed against a consumer-owned mock HTTP service. No actual customer integration, enterprise authorization, agent execution or production readiness is claimed.*

[Back to the repository](./README.md)
