# AI benefits realisation resources

> **Historical teaching templates.** The earlier worked CSV example uses INR. For the current USD developer workflow, use the [single calculator and pilot tracker](../../docs/business-case-calculator/index.html). These legacy templates are retained as optional references, not required materials.

Companion to [How to Build an AI Benefits Realisation Framework](../../ai-benefits-realisation-framework.md).

## Start here

| Resource | Purpose |
|---|---|
| [Baseline and benefit charter](./baseline-and-benefit-charter-template.md) | Define the measurement and ownership agreement before delivery |
| [Benefits register template](./benefits-register-template.csv) | Record one row per benefit definition version |
| [Period tracker template](./period-tracker-template.csv) | Record one row per benefit definition and reporting period |
| [Period review template](./period-review-template.md) | Reconcile evidence, variances, financial impact and owner decisions |
| [Worked benefits register](./benefits-register-example.csv) | Four fictional benefits for the distribution company |
| [Worked period tracker](./period-tracker-example.csv) | Twelve fictional benefit-period records across three periods |

CSV templates contain only headers. Open them in a spreadsheet or use a CSV reader; copy the examples separately. CSV does not preserve formulas, types or validation rules. Import identifiers and dates as text where necessary; enter approved decimal values using a dot as the decimal separator. Do not expose real payroll, customer or security evidence in public files.

## Data dictionary and usage

The register key is benefit_id + definition_version. The tracker key adds period_id. Keep approved original forecasts and baseline references unchanged. Save dated snapshots and review notes for changes to reforecasts and evidence; the tracker is a current reporting view, not an immutable audit log. If the measure's definition changes materially, create a new definition version and document comparability; a comparator update alone need not change the metric definition.

| Field or group | Meaning |
|---|---|
| baseline_value, baseline_unit, baseline_ref | Original measurement or agreed counterfactual input and source |
| original_period_target, target_basis | Approved benefit target in the benefit unit and its assumptions |
| original_forecast | Frozen original period commitment in the benefit unit |
| reforecast | Revised expectation recorded before outcome observation; preserve approval snapshot separately |
| observed_change | Change against original baseline or defined gross benefit mechanism |
| attributable_estimate | Estimated AI contribution after comparator and confounder review |
| verified_value | Amount accepted by the designated reviewer; not necessarily cash |
| eligible_count, assisted_count | Population coverage and usage; repeated across benefit rows, not additive |
| comparator_ref, observation_ref, attribution_ref, verification_ref | References to separately maintained evidence; not evidence themselves |
| overlap_group | Related metrics that must not be summed as independent benefits |
| owner_action, notes | Outstanding decision, calculation explanation and next step |

Status values for the example: APPROVED (definition); OBSERVED (measurement not yet attributed); ATTRIBUTION_PENDING_REVIEW (estimate available but reviewer has not accepted it); VERIFIED (designated reviewer has accepted a value in the fictional exercise). Other practical statuses include PLANNED, MEASURING, REJECTED and RETIRED. Blank numeric fields mean missing or unverified, not zero. Negative values can be valid.

## Worked example boundaries

All dates, values, roles and SIM-prefixed evidence references are invented. No supporting payroll, operations dataset, actual evidence approval or customer result exists. VERIFIED means accepted within the simulated scenario only. The three periods use a fixed original monthly plan; the third period uses an adjusted comparator to reflect a fictional parallel process improvement. The revised forecasts are assumed to have been frozen before each period's outcomes were observed; they happen to match the estimates in this constructed example, not a forecast accuracy claim.

Period-two values match article #17. The finance example illustrates conditional paid overtime displacement and does not imply actual staffing reduction. The labour and cash metrics share LABOUR-01 to signal overlap. Costs and expected residual losses from article #18 are not realized savings. The period-review template includes a separate cash bridge.

Store high-precision values in an actual source system; the CSV illustrates rounded reporting values. Do not sum rate changes across periods. Check repeated volume counts and use weighted denominators where required. There is no automation or spreadsheet formula engine in these resources, and no licence change is made.
