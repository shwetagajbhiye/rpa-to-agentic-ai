# Excel companion: v0.3 review record

A standalone formula-driven Excel workbook, AI_Business_Case_Studio_v0.3.xlsx, was prepared for editorial/product review. The binary was delivered separately to the project user; it is not present in this branch. The following digest identifies the exact delivered file, not a downloadable repository asset.

SHA-256: cf500501be078af680957a29859173ccb2709c1dc04a8752ca40f1ecb02d01f4

## Scope

Ten worksheets: Start here, Comparison, Base inputs, Downside inputs, Upside inputs, Base forecast, Downside forecast, Upside forecast, Evidence register, Reconciliation. USD only. Four candidate architectures plus the existing baseline, three independently editable scenarios, 1–60 month horizon, itemised setup and operating costs, two effective model billing lines, and 621 numeric-assumption evidence records. Yellow cells are editable inputs. Forecasts use spreadsheet formulas, not embedded JavaScript or static results. Blank or invalid required numeric inputs block the affected forecast. A custom blank case can be prepared by clearing input cells in a separate workbook copy.

The evidence register compares the current input with a separately recorded reviewed value. A changed value flags the record stale; source and maturity remain user declarations.

## Reference and verification

The workbook uses the synthetic v0.3 inputs and compares its results with the committed engine at [a8255c3](https://github.com/shwetagajbhiye/rpa-to-agentic-ai/blob/a8255c3d49ec9b823aef0df50eeea28c0178c021/docs/business-case-calculator/engine.js) (engine blob a8080bdab7beeda030ee527e1c72374a38da9222).

All 132 reference checks passed (11 output metrics × four candidates × three scenarios) at absolute tolerance 0.00001 in raw units. Input-change checks passed: zero adoption restores baseline quality and no released capacity; 50% cash conversion recalculates cash impact; missing setup cost suppresses the affected result; a one-month horizon recalculates the baseline and forecast. Original inputs were restored and 132 checks passed again. Formula error scan found no matching errors. The workbook ZIP integrity check passed. Calculation and rendering checks used a spreadsheet library, not desktop Microsoft Excel.

| Base scenario | Economic cost (USD) | Incremental cash (USD) |
|---|---:|---:|
| Existing process | 97,200.00 | Reference |
| RPA | 71,295.00 | -6,864.00 |
| Copilot | 82,375.20 | -7,043.20 |
| Hybrid | 79,406.40 | -13,798.40 |
| Agentic AI | 91,165.50 | -23,137.50 |

The reference values are synthetic and frozen. Changing inputs intentionally changes the reconciliation outcome. No cash savings are assumed at the default zero conversion rate. Formula agreement does not establish empirical validity or constitute financial assurance.

## Release gates

Upload the exact workbook binary to the review branch, verify its digest, and test actual Excel opening, editing, recalculation and presentation before public release. The tool connection cannot transfer the generated local binary into the repository in this session. Independent finance review, actual browser testing, incomplete draft handling, seasonality/stepwise costs and licensing remain pending. Article #20 stays unmerged. No existing article or Pages setting changed.
