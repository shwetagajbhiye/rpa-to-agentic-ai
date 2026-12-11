# AI agent economics teaching example

> **Historical Python teaching example.** The earlier INR fixtures are retained for reproducibility. Use the [current USD developer calculator](../../docs/business-case-calculator/index.html) for new business cases. This is an optional technical reference, not a prerequisite.

Companion to [The Economics of an AI Agent: From Token Costs to Break-even](../../ai-agent-economics.md).

Compare manual, hybrid and agent-led processing using synthetic monthly volume, adoption, human effort, token charges, tool costs, fixed expenses, setup allocation and expected residual loss. The results are modeled economic costs, not realized cash savings or forecasts.

## Run

Use Python 3.13. No third-party dependencies, internet connection or API credentials are required.

```bash
cd examples/ai-economics
python economics.py
python -m unittest -v
```

Edit scenarios.json to explore alternative inputs. Use decimal strings and one consistent currency. Outcome rates must be mutually exclusive proportions of all eligible cases, and their combined rate cannot exceed one. Assisted handling time includes correction and fallback; residual losses exclude effort already included in labour.

## Recorded execution

Python 3.13.5, standard library only. Final test run:

```text
Ran 17 tests in 0.002s

OK
```

The initial suite identified a Decimal rounding residual in labour calculation. The final implementation multiplies before dividing and uses exact fractions for the parity calculation, including a new recurring-fraction boundary regression test.

Observed calculator output:

```text
100 Manual: 13200.00 | Hybrid: 24000.00 | Agent-led: 33400.00
350 Manual: 46200.00 | Hybrid: 46500.00 | Agent-led: 56900.00
358 Manual: 47256.00 | Hybrid: 47220.00 | Agent-led: 57652.00
1000 Manual: 132000.00 | Hybrid: 105000.00 | Agent-led: 118000.00
2000 Manual: 264000.00 | Hybrid: 195000.00 | Agent-led: 212000.00
Hybrid sustained parity vs manual: 358
Agent-led sustained parity vs manual: 632
```

| Tested file | Git blob SHA-1 |
|---|---|
| economics.py | aef84f2ef4424a1159462a969502f7cb9d09fa03 |
| scenarios.json | df132037169fb0a7c90862d4c4354b282c8367e9 |
| test_economics.py | 58312b72447367f50798c6421de989303abb4690 |

All three hashes match committed contents. Reproduce with git hash-object economics.py scenarios.json test_economics.py. The runtime is not a benchmark.

## Limitations

The model assumes linear costs, stable usage, adoption, error rates and case mix over the planning horizon. It excludes discounting, tax, staffing steps and other non-linear cost effects. Setup allocation is not an accounting policy; loaded labour valuation is not automatically cash savings. Expected loss is not a measured expense. The model is intended for trusted local decimal-string inputs, not external financial data ingestion or provider billing validation. None in break_even means no sustained parity at all higher volumes, not necessarily that a higher-slope candidate is never cheaper. Control and release decisions require separate evidence. No actual model calls, commercial deployments, invoice reconciliation, CI run or licence change.
