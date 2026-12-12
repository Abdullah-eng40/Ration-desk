# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach

Use the existing Next.js App Router project. Keep family validation, eligibility, duplicate-CNIC checks, and CNIC masking in `lib/ration-desk.ts`, using its existing public names and types. The page handles form interaction and browser storage; it must not repeat business checks. Keep browser storage access in the client page, with reads inside `useEffect`.

## 2. Files

| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Change | Implement `maskCnic` and `createRationDesk` without changing the contract |
| `tests/01-families.test.ts` | New | Test family registration, validation, duplicate refusal, and eligibility |
| `tests/01-families-screen.test.ts` | New | Test family screen output, masking, and validation messages |
| `app/page.tsx` | Change | Family form, messages, saved family list, and browser storage integration |
| `app/globals.css` | Change only if needed | Style the family screen |

## 3. Data and functions

Use the existing types and public contract in `lib/ration-desk.ts`. A desk instance owns its family data. `createRationDesk(saved?)` restores supplied data and provides the existing `registerFamily`, `getFamily`, and `getData` methods. The eligibility status is computed during registration and returned with the saved family. Do not add React, localStorage, or database code to `lib/ration-desk.ts`.

The page loads stored data in `useEffect`, creates a desk from that data, and stores the desk data after a successful registration. A failed registration leaves stored data unchanged. The CNIC input is cleared after successful registration; saved CNICs are masked in the list and are never shown in full there.

## 4. Screens

The home page contains the family registration form with name, CNIC, phone, area, members, monthly income, and a Save button. It shows clear validation messages, preserves typed values after refusal, and clears the form after success. The saved list shows the head name, masked CNIC, area, member count, and eligibility status.

## 5. Test plan

| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a to R6-b: validate and register family field values | R1-R6 | `tests/01-families.test.ts` |
| R7-a: refuse a duplicate CNIC without changing data | R7 | `tests/01-families.test.ts` |
| R8-a to R8-d: classify income per person at each boundary | R8 | `tests/01-families.test.ts` |
| R9-a: show a masked CNIC in the saved list | R9 | `tests/01-families-screen.test.ts` |
| R9-b: hide a duplicate CNIC in the refusal message | R9 | `tests/01-families-screen.test.ts` |
| R10-a and R10-b: show errors and save nothing for invalid values | R10 | `tests/01-families.test.ts` and `tests/01-families-screen.test.ts` |

Each rule test makes a new desk with `createRationDesk()`. Screen output tests use the existing Vitest Node environment and React server rendering; do not add a test dependency.

## 6. Risks

- Clearing browser data loses records. Agree on a backup before real use.
- Multiple open tabs could overwrite each other. Load current data before saving.
- Storage could be full or blocked. Show `Could not save. Nothing was changed.` and do not show a success result.
- Anyone using the computer can read stored CNICs. Masking protects the screen only.
