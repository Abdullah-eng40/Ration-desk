# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Extend the app from feature 01 with stock functions and one screen.
Package sizes and low-stock limits are fixed tables in one file.
Taking out a package checks all 5 items first, then changes them together.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| src/logic/stock.ts | New | Items, packages, adding, taking out, low items |
| src/screens/stock.ts | New | Stock table and add form |
| src/main.ts, index.html | Changed | Adds the Stock menu entry |
| tests/stock.test.ts | New | Rule tests |
| tests/stock.screen.test.ts | New | Screen tests |

## 3. Data
Uses `stock` in the saved data.

```json
{ "stock": { "flour": 75, "rice": 40, "sugar": 20, "oil": 20, "daal": 20 } }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock | data, item, typed quantity | new data, or a message | R12 |
| packageFor | members | package name and quantities | R13 |
| lowItems | stock | list of low items | R14 |
| takePackage | stock, package | new stock, or list of short items | R15 |

## 5. Screens
**Stock:** a table with item, quantity, unit and a "Running low" mark written in words, not only colour.
Below it, a form with item (drop-down), quantity and **Add stock**.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| new desk shows 5 items at 0 | R11-a | tests/stock.screen.test.ts |
| adds stock twice | R12-a | tests/stock.test.ts |
| refuses bad quantities | R12-b | tests/stock.test.ts |
| 1 and 4 members get Small | R13-a | tests/stock.test.ts |
| 5 and 20 members get Large | R13-b | tests/stock.test.ts |
| 99 flour is low | R14-a | tests/stock.screen.test.ts |
| 100 flour is not low | R14-b | tests/stock.screen.test.ts |
| rice and oil are low | R14-c | tests/stock.test.ts |
| takes exactly all stock | R15-a | tests/stock.test.ts |
| refuses when one item is short | R15-b | tests/stock.test.ts |

## 7. Risks
- A volunteer may add the wrong quantity and cannot undo it. Show "Add 500 kg flour?" to confirm before saving.
- The low limit is a guess. Keep it in one place so it is easy to change.
