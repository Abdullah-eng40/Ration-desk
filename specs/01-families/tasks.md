# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (setup): Create the Vite + TypeScript + Vitest project | Files: package.json, tsconfig.json, vite.config.ts, index.html, src/main.ts | Done when: `npm run build` works and one sample test passes
- [ ] 2 (R1-R6): Write tests for the field checks | Files: tests/families.test.ts | Done when: tests for R1-a to R6-b fail for the right reason
- [ ] 3 (R1-R6): Write the data shapes and `validateFamily` | Files: src/types.ts, src/logic/families.ts | Done when: tests from task 2 pass
- [ ] 4 (R8): Write tests, then `eligibility` | Files: tests/families.test.ts, src/logic/families.ts | Done when: R8-a to R8-d pass
- [ ] 5 (R7, R10): Write tests for duplicates and saving nothing | Files: tests/families.test.ts | Done when: tests for R7-a and R10-a fail
- [ ] 6 (R7, R10): Write storage and `registerFamily` | Files: src/storage.ts, src/logic/families.ts | Done when: tests from task 5 pass
- [ ] 7 (R9, R10): Write screen tests | Files: tests/families.screen.test.ts | Done when: tests for R9-a, R9-b, R10-b fail
- [ ] 8 (R10): Build the form and its messages | Files: src/screens/families.ts, src/main.ts, index.html | Done when: R10-b passes
- [ ] 9 (R9): Build the family list with `maskCnic` | Files: src/screens/families.ts, src/logic/families.ts | Done when: R9-a and R9-b pass
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
