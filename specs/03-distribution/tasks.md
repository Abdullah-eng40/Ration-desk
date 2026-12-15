# Tasks: Distribution day

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R16-R18): Write tests for who is refused | Files: tests/distribution.test.ts | Done when: tests for R16-a to R18-b fail
- [ ] 2 (R18): Add the ration record and `monthOf` | Files: src/types.ts, src/logic/distribution.ts | Done when: 31 December 19:30 UTC gives 2027-01
- [ ] 3 (R16-R18): Write `checkRation` | Files: src/logic/distribution.ts | Done when: R16-b, R16-c, R17-a pass
- [ ] 4 (R19-R21): Write tests for stock and slips | Files: tests/distribution.test.ts | Done when: tests for R19-b to R21-b fail
- [ ] 5 (R19-R21): Write `giveRation` | Files: src/logic/distribution.ts | Done when: all tests in tests/distribution.test.ts pass
- [ ] 6 (R19): Write screen tests, including double click | Files: tests/distribution.screen.test.ts | Done when: both tests fail
- [ ] 7 (R16-R21): Build the Distribution screen | Files: src/screens/distribution.ts, src/main.ts, index.html | Done when: tests from task 6 pass
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
