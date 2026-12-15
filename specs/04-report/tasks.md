# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R22-R24): Write tests for totals, areas and items | Files: tests/report.test.ts | Done when: tests for R22-a to R24-a fail
- [ ] 2 (R22-R24): Write the totals in `monthlyReport` | Files: src/logic/report.ts | Done when: tests from task 1 pass
- [ ] 3 (R25): Write tests, then the missed-families list | Files: tests/report.test.ts, src/logic/report.ts | Done when: R25-a to R25-c pass
- [ ] 4 (R26): Write CSV tests, including awkward names | Files: tests/report.test.ts | Done when: tests for R26-b, R26-c and the edge cases fail
- [ ] 5 (R26): Write `reportToCsv` | Files: src/logic/report.ts | Done when: tests from task 4 pass
- [ ] 6 (R26): Write the download screen test | Files: tests/report.screen.test.ts | Done when: the test for R26-a fails
- [ ] 7 (R22-R26): Build the Report screen and download | Files: src/screens/report.ts, src/main.ts, index.html | Done when: R26-a passes
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
