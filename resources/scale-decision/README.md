# Scale decision resources

Companion to [When a Successful AI Pilot Should NOT Be Scaled](../../when-not-to-scale-ai-pilot.md).

- [Executive decision memorandum](./executive-decision-memo.md): worked recommendation, options, gates, ownership and decision expiry.
- [Scenario comparison script](./compare_expansion.py): reproduces the second-region comparison and sensitivity cases using the existing [economics calculator](../../examples/ai-economics/README.md).
- [Benefits realisation resources](../benefits-realisation/README.md): reuse the approved definition, period tracker and review formats. Do not treat the proposed expansion forecasts as observed or verified benefits.

## Run

From the repository root using Python 3.13:

```bash
python resources/scale-decision/compare_expansion.py
```

No third-party dependencies or credentials are needed. The script imports the previously published economics.py and scenarios.json without changing either file. It replaces the relevant assumptions in memory.

## Recorded local execution

Python 3.13.5. Executed the script with the two existing source files verified by Git blob SHA-1.

```text
Pessimistic volume 200 manual 24400.00 candidate 45675.00 economic advantage -21275.00 parity None released hours 0.83 recurring expense 16375.00 gross cash forecast 0.00 net recurring cash forecast -16375.00 12-month cash forecast after setup -256500.00
Base volume 350 manual 42700.00 candidate 55934.38 economic advantage -13234.38 parity 947 released hours 13.12 recurring expense 16984.38 gross cash forecast 6000.00 net recurring cash forecast -10984.38 12-month cash forecast after setup -191812.50
Optimistic volume 1000 manual 122000.00 candidate 102937.50 economic advantage 19062.50 parity 525 released hours 63.75 recurring expense 19187.50 gross cash forecast 22500.00 net recurring cash forecast 3312.50 12-month cash forecast after setup -20250.00
Base cost at 350 55934.38 parity 947
Assisted effort 7 min cost at 350 53309.38 parity 708
Double token prices cost at 350 56406.88 parity 1008
Fixed recurring 8000 cost at 350 47934.38 parity 586
Deterministic redesign cost at 350 43362.50 parity 394
Base maximum fixed equivalent at 350: 7765.62
```

The displayed values are rounded to two decimal places using the active Decimal context; totals are calculated before rounding.

| Executed file | Git blob SHA-1 |
|---|---|
| examples/ai-economics/economics.py | aef84f2ef4424a1159462a969502f7cb9d09fa03 |
| examples/ai-economics/scenarios.json | df132037169fb0a7c90862d4c4354b282c8367e9 |
| resources/scale-decision/compare_expansion.py | a04857f70c11ea09eec6fb900ed116cdef3d18b1 |

## Interpretation and limitations

All scenario inputs, evidence and decisions are fictional. Economic cost includes labour valuation, expected residual loss and setup allocation. The incremental cash forecast includes hypothetical overtime displacement, recurring AI expenses and the new one-time setup payment within a twelve-month horizon. It assumes stable operating conditions and excludes discounting, tax, ramp-up and additional commercial gains. It does not establish actual savings, payback, forecast probabilities or readiness. The three scenarios do not represent a probability distribution. The script is an executed calculation example, not a new automated test suite, CI run, independent financial validation or approval engine.

No existing economics, benefits templates or licence terms were changed.
