# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
A small web page built with TypeScript and Vite, with no server. Tests run with Vitest.
Rules live in plain functions, separate from the screens, so each one can be tested.
All data is kept in the browser's local storage under one key, so one save writes everything or nothing.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| package.json, tsconfig.json, vite.config.ts | New | Project setup, `npm test`, `npm run build` |
| index.html | New | The page and its menu |
| src/main.ts | New | Starts the app and switches screens |
| src/types.ts | New | Shapes of the stored data |
| src/storage.ts | New | Loads and saves the data |
| src/logic/families.ts | New | Checking, eligibility, masking, registering |
| src/screens/families.ts | New | Form and family list |
| tests/families.test.ts | New | Rule tests |
| tests/families.screen.test.ts | New | Screen tests (jsdom) |

## 3. Data
One object under the key `ration-desk`. Later features fill `stock` and `rations`.

```json
{
  "families": [
    {
      "cnic": "42101-1234567-1",
      "headName": "Amina Bibi",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 5,
      "monthlyIncome": 40000,
      "registeredAt": "2026-12-12T06:23:00.000Z"
    }
  ],
  "stock": { "flour": 0, "rice": 0, "sugar": 0, "oil": 0, "daal": 0 },
  "rations": [],
  "nextSlip": 1
}
```

The eligibility result is not stored. It is worked out from income and members.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| validateFamily | form values, saved families | clean family, or list of messages | R1 to R7, R10 |
| eligibility | income, members | eligible, review or not-eligible | R8 |
| maskCnic | CNIC | 42101-\*\*\*\*\*\*\*-1 | R9 |
| registerFamily | data, form values, time | new data, or list of messages | R7, R10 |
| loadData | nothing | saved data, or empty data | R10 |
| saveData | data | nothing; fails loudly if it cannot save | R10 |

`eligibility` compares `income <= 8000 * members` and `income <= 12000 * members`, so there is no rounding.

## 5. Screens
**Families:** a form with name, CNIC, phone, area (drop-down), members, income and a **Save** button.
Messages appear above the form, and typed values stay when something is wrong.
After saving, the form clears and shows the result.
Below the form is a list: name, masked CNIC, area, members, result.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| saves a family with a name | R1-a | tests/families.test.ts |
| refuses an empty name | R1-b | tests/families.test.ts |
| accepts a correct CNIC | R2-a | tests/families.test.ts |
| refuses a badly formed CNIC | R2-b | tests/families.test.ts |
| accepts a correct phone | R3-a | tests/families.test.ts |
| refuses a badly formed phone | R3-b | tests/families.test.ts |
| accepts a listed area | R4-a | tests/families.test.ts |
| refuses another area | R4-b | tests/families.test.ts |
| accepts 1 and 20 members | R5-a | tests/families.test.ts |
| refuses 0, 21 and 2.5 members | R5-b | tests/families.test.ts |
| accepts whole-rupee income | R6-a | tests/families.test.ts |
| refuses other income values | R6-b | tests/families.test.ts |
| refuses a CNIC used before | R7-a | tests/families.test.ts |
| 8,000 per person is eligible | R8-a | tests/families.test.ts |
| just above 8,000 is review | R8-b | tests/families.test.ts |
| 12,000 per person is review | R8-c | tests/families.test.ts |
| just above 12,000 is not eligible | R8-d | tests/families.test.ts |
| list shows a masked CNIC | R9-a | tests/families.screen.test.ts |
| duplicate message hides the CNIC | R9-b | tests/families.screen.test.ts |
| one wrong value saves nothing | R10-a | tests/families.test.ts |
| all wrong values are reported | R10-b | tests/families.screen.test.ts |

## 7. Risks
- Clearing the browser loses all records. Tell the desk, and agree on a backup before real use.
- Two open tabs could overwrite each other. Load the data fresh before every save.
- Storage could be full or blocked. Show "Could not save. Nothing was changed."
- Anyone using the computer can read the stored CNICs. Masking protects the screen only.
