# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R1-R6): Write tests for family field validation | Files: `tests/01-families.test.ts` | Done when: tests for R1-a to R6-b fail for the right reason
- [ ] 2 (R1-R6): Implement family validation and registration | Files: `lib/ration-desk.ts` | Done when: task 1 tests pass
- [ ] 3 (R8): Write eligibility boundary tests | Files: `tests/01-families.test.ts` | Done when: tests for R8-a to R8-d fail for the right reason
- [ ] 4 (R8): Implement eligibility classification | Files: `lib/ration-desk.ts` | Done when: task 3 tests pass
- [ ] 5 (R7, R10): Write duplicate and no-change refusal tests | Files: `tests/01-families.test.ts` | Done when: tests for R7-a and R10-a fail for the right reason
- [ ] 6 (R7, R10): Implement duplicate checks and refusal results | Files: `lib/ration-desk.ts` | Done when: task 5 tests pass
- [ ] 7 (R9, R10): Write family screen tests | Files: `tests/01-families-screen.test.ts` | Done when: tests for R9-a, R9-b, and R10-b fail for the right reason
- [ ] 8 (R10): Build the family form and messages | Files: `app/page.tsx`, `app/globals.css` if needed | Done when: R10-b passes
- [ ] 9 (R9): Build the saved family list and mask CNICs | Files: `app/page.tsx`, `lib/ration-desk.ts` | Done when: R9-a and R9-b pass
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and the screen has been tried by hand
