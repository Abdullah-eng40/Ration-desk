# Spec: Distribution day

- Feature: 03 Distribution day
- Status: Done

## 1. Goal
Volunteers give ration only to eligible families, once a month, and only when stock is enough.
Each ration gets a slip number.

## 2. User stories
- As a volunteer, I want to find a family by CNIC, so that I know if they can get ration.
- As a volunteer, I want a clear reason when a family is refused, so that I can explain it to them.
- As a supervisor, I want every ration recorded, so that no family collects twice.

## 3. Rules
- R16: Only eligible families get ration. Review and not-eligible families are refused with a clear message.
- R17: A CNIC that is not registered is refused.
- R18: A family gets ration once in a calendar month, by Pakistan time.
- R19: The family gets the package for its size (R13). If any item is not enough, the ration is refused and nothing changes.
- R20: Giving ration reduces the stock.
- R21: Every ration gets its own slip number: S-0001, S-0002 and so on. Numbers are never reused.

Refusals are checked in this order, and the first one that applies is shown:

| Reason | Message |
|---|---|
| CNIC badly formed | Enter the CNIC like 42101-1234567-1. |
| Not registered | This CNIC is not registered. |
| Review | This family needs a supervisor's check. No ration yet. |
| Not eligible | This family is not eligible for ration. |
| Already given | This family already got ration this month (slip S-0001). |
| Stock short | Not enough stock: (items). Nothing was given. |

## 4. Acceptance criteria
- R16-a: Given an eligible family of 3 and enough stock, when I give ration, then it succeeds.
- R16-b: Given a review family, when I give ration, then I see the review message and nothing changes.
- R16-c: Given a not-eligible family, when I give ration, then I see the not-eligible message and nothing changes.
- R17-a: Given CNIC 42101-7654321-3 is not registered, when I give ration, then I see "This CNIC is not registered."
- R18-a: Given a family got ration on 2 December 2026, when I try on 30 December 2026, then it is refused and the message shows the first slip number.
- R18-b: Given a family got ration on 31 December 2026, when I try on 1 January 2027 at 00:30 Pakistan time, then it succeeds.
- R19-a: Given an eligible family of 5 and enough stock, when I give ration, then the slip shows the Large package.
- R19-b: Given flour is 100, oil is 3 and the other items are 100, when a family of 5 asks, then I see "Not enough stock: oil. Nothing was given.", stock is unchanged and no slip is made.
- R20-a: Given every item is 50, when a family of 3 gets ration, then stock is flour 40, rice 45, sugar 48, oil 48, daal 48.
- R21-a: Given no ration yet, when two families get ration, then the slips are S-0001 and S-0002.
- R21-b: Given the last slip is S-0001, when an attempt is refused and then another succeeds, then the new slip is S-0002.

## 5. Edge cases
- Pressing the give button twice quickly gives one ration.
- A refused family can get ration later in the same month once the cause is gone, for example when stock arrives.
- Spaces around the typed CNIC are removed.

## 6. Not included
- Cancelling a ration
- Printing the slip
- Supervisor approval of review families

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Is "once a month" a calendar month, or 30 days? | calendar month. |
| What if a ration was given by mistake? | cannot be cancelled in this version. |
| If a Large package is short, may we give a Small one or part of it? | no, refuse. |
| Do slip numbers restart each month? | Yes. |
| May another person collect for the family? | Yes, if they give the registered CNIC. |

