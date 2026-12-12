# Spec: Families

- Feature: 01 Families

## 1. Goal
Volunteers register each family once, so the desk knows who can get ration.
It replaces the paper register and stops the same CNIC being registered twice.

## 2. User stories
- As a volunteer, I want to register a family, so that it can be checked for ration.
- As a volunteer, I want a clear message when a detail is wrong, so that I can fix it.
- As a supervisor, I want to see which families need a check, so that I can follow them up.

## 3. Rules
- R1: The name of the head of the family is required.
- R2: CNIC is written as 5 digits, dash, 7 digits, dash, 1 digit.
- R3: Phone is 11 digits and starts with 03.
- R4: Area is one of Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members is a whole number from 1 to 20.
- R6: Monthly family income is a whole number of rupees.
- R7: One CNIC can be registered only once.
- R8: Income per person = income divided by members. Up to Rs 8,000 is eligible. Above Rs 8,000 up to Rs 12,000 is review. Above Rs 12,000 is not eligible.
- R9: The screen never shows a saved CNIC in full. It shows 42101-\*\*\*\*\*\*\*-1.
- R10: If any detail is wrong, nothing is saved and a clear message is shown.

Messages, one for each wrong detail:

| Detail | Message |
|---|---|
| Name | Enter the name of the head of the family. |
| CNIC form | Enter the CNIC like 42101-1234567-1. |
| CNIC used before | This CNIC is already registered. |
| Phone | Enter an 11-digit phone number that starts with 03. |
| Area | Choose an area from the list. |
| Members | Family members must be a whole number from 1 to 20. |
| Income | Enter the monthly income as a whole number of rupees. |

## 4. Acceptance criteria
- R1-a: Given the name "Amina Bibi" and other correct details, when I save, then the family is saved.
- R1-b: Given a name that is empty or only spaces, when I save, then I see "Enter the name of the head of the family."
- R2-a: Given CNIC 42101-1234567-1, when I save, then it is accepted.
- R2-b: Given CNIC 4210112345671 or 42101-123456-1, when I save, then it is refused.
- R3-a: Given phone 03001234567, when I save, then it is accepted.
- R3-b: Given phone 0300123456, 04001234567 or 0300-1234567, when I save, then it is refused.
- R4-a: Given area Orangi, when I save, then it is accepted.
- R4-b: Given area "Clifton", when I save, then it is refused.
- R5-a: Given 1 or 20 members, when I save, then it is accepted.
- R5-b: Given 0, 21 or 2.5 members, when I save, then it is refused.
- R6-a: Given income 45000, when I save, then it is accepted.
- R6-b: Given income -1, 45000.5, "abc" or empty, when I save, then it is refused.
- R7-a: Given CNIC 42101-1234567-1 is registered, when I register it again with another name, then I see "This CNIC is already registered." and there is still 1 family.
- R8-a: Given 5 members and income 40,000, when I save, then the result is eligible.
- R8-b: Given 5 members and income 40,001, when I save, then the result is review.
- R8-c: Given 5 members and income 60,000, when I save, then the result is review.
- R8-d: Given 5 members and income 60,001, when I save, then the result is not eligible.
- R9-a: Given a saved family with CNIC 42101-1234567-1, when I see the list, then it shows 42101-\*\*\*\*\*\*\*-1.
- R9-b: Given that CNIC is already registered, when I register it again, then the message does not contain 1234567.
- R10-a: Given a wrong phone and all else correct, when I save, then nothing is saved and the message is about the phone.
- R10-b: Given a wrong phone and wrong area, when I save, then nothing is saved and I see both messages.

## 5. Edge cases
- Spaces before or after a typed value are removed before checking.
- Income per person is not rounded. 24,001 for 3 members is above 8,000, so it is review.
- Review and not-eligible families are also saved, so they can be refused later (R16).

## 6. Not included
- Deleting or editing families
- SMS, WhatsApp messages, printing
- Login and user accounts (assumed, see questions)

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How does a supervisor approve or reject a "review" family? | Not asked yet. Assumed: not in this version, the family stays "review". |
| Will one computer be used, or several at the same time? | Not asked yet. Assumed: one computer, one browser. |
| Do volunteers and supervisors need to log in? | Not asked yet. Assumed: no. |
| How do we fix a typing mistake, or a change in income? | Not asked yet. Assumed: not possible in this version. |
| Is income 0 allowed? | Not asked yet. Assumed: yes. |
| May two families share one phone number? | Not asked yet. Assumed: yes. |
| Two adults of one home have different CNICs. Must we catch this? | Not asked yet. Assumed: no, only the CNIC is checked. |
| Does R9 also cover the box where the volunteer types the CNIC? | Not asked yet. Assumed: typing is visible, the box is cleared after saving. |
