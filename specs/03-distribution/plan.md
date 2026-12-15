# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
One function runs all the checks and returns either the new data or a reason.
The ration record, the stock change and the slip number are saved in one write.
The checks run again on the latest saved data when **Give ration** is pressed.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| src/logic/distribution.ts | New | Checks, month, giving ration |
| src/screens/distribution.ts | New | Find family and give ration |
| src/types.ts | Changed | Adds the ration record |
| src/main.ts, index.html | Changed | Adds the Distribution menu entry |
| tests/distribution.test.ts | New | Rule tests |
| tests/distribution.screen.test.ts | New | Screen tests |

## 3. Data
Each ration stores the items given, so the report does not depend on the package table.

```json
{
  "rations": [
    {
      "slipNo": "S-0001",
      "cnic": "42101-1234567-1",
      "givenAt": "2026-12-12T06:23:00.000Z",
      "package": "large",
      "items": { "flour": 20, "rice": 10, "sugar": 4, "oil": 4, "daal": 4 }
    }
  ],
  "nextSlip": 2
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| monthOf | time | month such as 2026-12, in Asia/Karachi | R18 |
| checkRation | data, CNIC, time | family and package, or a reason | R16 to R19 |
| giveRation | data, CNIC, time | new data and slip, or a reason | R19 to R21 |

`giveRation` uses `checkRation`, then `packageFor` and `takePackage` from feature 02.
The time is passed in, so tests can use any date.

## 5. Screens
**Distribution:** a CNIC box and **Find**.
It shows the head's name, masked CNIC, members and package, or the refusal message.
**Give ration** appears only when allowed. After it is pressed, the slip number shows in large text.
Changing the CNIC box removes the found family.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| eligible family gets ration | R16-a | tests/distribution.test.ts |
| review family is refused | R16-b | tests/distribution.test.ts |
| not-eligible family is refused | R16-c | tests/distribution.test.ts |
| unknown CNIC is refused | R17-a | tests/distribution.test.ts |
| second ration in a month is refused | R18-a | tests/distribution.test.ts |
| new month starts on Pakistan time | R18-b | tests/distribution.test.ts |
| slip shows the Large package | R19-a | tests/distribution.screen.test.ts |
| one short item changes nothing | R19-b | tests/distribution.test.ts |
| stock goes down | R20-a | tests/distribution.test.ts |
| slips count up | R21-a | tests/distribution.test.ts |
| refusal uses no slip number | R21-b | tests/distribution.test.ts |
| double click gives one ration | Edge case | tests/distribution.screen.test.ts |

## 7. Risks
- A wrong computer date puts a ration in the wrong month. Show today's date on the screen.
- Two tabs could give ration twice. Load the data fresh inside `giveRation`.
