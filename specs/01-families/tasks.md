# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1-R6): Write tests for family field validation | Files: `tests/01-families.test.ts` | Done when: tests for R1-a to R6-b fail for the right reason
- [x] 2 (R1-R6, R8): Write R8 boundary tests, then implement family validation, registration, and eligibility | Files: `tests/01-families.test.ts`, `lib/ration-desk.ts` | Done when: R1-a to R6-b and R8-a to R8-d pass
- [x] 3 (R7, R10): Write duplicate and no-change refusal tests | Files: `tests/01-families.test.ts` | Done when: R7-a fails because duplicate detection is missing, and R10-a passes while confirming invalid data leaves saved data unchanged
- [ ] 4 (R7, R10): Implement duplicate checks and refusal results | Files: `lib/ration-desk.ts` | Done when: task 3 tests pass
- [ ] 5 (R9, R10): Write family screen tests | Files: `tests/01-families-screen.test.ts` | Done when: tests for R9-a, R9-b, and R10-b fail for the right reason
- [ ] 6 (R10): Build the family form and messages | Files: `app/page.tsx`, `app/globals.css` if needed | Done when: R10-b passes
- [ ] 7 (R9): Build the saved family list and mask CNICs | Files: `app/page.tsx`, `lib/ration-desk.ts` | Done when: R9-a and R9-b pass
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and the screen has been tried by hand
