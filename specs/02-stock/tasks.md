# Tasks: Stock

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R12, R13): Write tests for adding stock and packages | Files: tests/stock.test.ts | Done when: tests for R12-a to R13-b fail
- [ ] 2 (R11-R13): Write `addStock` and `packageFor` | Files: src/logic/stock.ts | Done when: tests from task 1 pass
- [ ] 3 (R14, R15): Write tests for low items and taking out | Files: tests/stock.test.ts | Done when: tests for R14-c, R15-a, R15-b fail
- [ ] 4 (R14, R15): Write `lowItems` and `takePackage` | Files: src/logic/stock.ts | Done when: tests from task 3 pass
- [ ] 5 (R11, R14): Write screen tests | Files: tests/stock.screen.test.ts | Done when: tests for R11-a, R14-a, R14-b fail
- [ ] 6 (R11, R12, R14): Build the Stock screen with a confirm step | Files: src/screens/stock.ts, src/main.ts, index.html | Done when: tests from task 5 pass
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
