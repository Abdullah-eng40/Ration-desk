# Plan: Monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Work the report out from the saved families and rations each time; store nothing new.
The screen and the CSV use the same report object, so their numbers match.
The browser makes the CSV file; no server is needed.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| src/logic/report.ts | New | Builds the report and the CSV text |
| src/screens/report.ts | New | Month picker, tables, download |
| src/main.ts, index.html | Changed | Adds the Report menu entry |
| tests/report.test.ts | New | Rule tests |
| tests/report.screen.test.ts | New | Screen tests |

## 3. Data
Nothing new is stored. The report object looks like this:

```json
{
  "month": "2026-12",
  "familiesHelped": 2,
  "byArea": { "Naya Nazimabad": 0, "Orangi": 2, "Korangi": 0, "Lyari": 0, "Malir": 0 },
  "used": { "flour": 30, "rice": 15, "sugar": 6, "oil": 6, "daal": 6 },
  "notServed": [
    { "headName": "Amina Bibi", "cnic": "42101-*******-1", "area": "Malir", "phone": "03001234567" }
  ]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| monthlyReport | data, month | report object | R22 to R25 |
| reportToCsv | report | CSV text | R26 |
| downloadCsv | text, file name | a downloaded file | R26 |

`monthlyReport` uses `monthOf`, `eligibility` and `maskCnic` from earlier features.
The CSV is UTF-8 with a byte-order mark, so spreadsheet programs read Urdu names.

## 5. Screens
**Report:** a month picker, the total, a table by area, a table of items used, the list of missed families and **Download CSV**.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| counts only the chosen month | R22-a | tests/report.test.ts |
| shows all five areas | R23-a | tests/report.test.ts |
| adds up items used | R24-a | tests/report.test.ts |
| lists only the missed family | R25-a | tests/report.test.ts |
| leaves out review and not eligible | R25-b | tests/report.test.ts |
| leaves out later registrations | R25-c | tests/report.test.ts |
| downloads the named file | R26-a | tests/report.screen.test.ts |
| CSV masks the CNIC | R26-b | tests/report.test.ts |
| CSV keeps the phone's first 0 | R26-c | tests/report.test.ts |
| CSV keeps awkward names safe | Edge cases | tests/report.test.ts |

## 7. Risks
- Commas, quotes or formula characters in names could break the file. Covered by the edge-case test.
- Month boundaries could differ between screens. Always use `monthOf`.
