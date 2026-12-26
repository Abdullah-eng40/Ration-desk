# Spec: Stock

- Feature: 02 Stock
- Status: Done

## 1. Goal
Volunteers record ration as it arrives, so the desk always knows what it has.
A warning shows before an item runs out.

## 2. User stories
- As a volunteer, I want to add stock when it arrives, so that the count is correct.
- As a volunteer, I want to see what each family size gets, so that I hand out the right amount.
- As a supervisor, I want a low-stock warning, so that I can buy more in time.

## 3. Rules
- R11: There are 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg). Each starts at 0.
- R12: Stock is added as a whole number above 0.
- R13: The package depends on family size.

| Package | Family size | Flour | Rice | Sugar | Oil | Daal |
|---|---|---|---|---|---|---|
| Small | 1 to 4 | 10 | 5 | 2 | 2 | 2 |
| Large | 5 or more | 20 | 10 | 4 | 4 | 4 |

- R14: An item is low when there is less than 5 large packages of it (assumed, see questions): flour below 100, rice below 50, sugar, oil and daal below 20.
- R15: Stock never goes below 0.

## 4. Acceptance criteria
- R11-a: Given a new desk, when I open Stock, then I see the 5 items with their units, each at 0.
- R12-a: Given flour is 0, when I add 50 and then 25, then flour is 75.
- R12-b: Given flour is 50, when I add 0, -5, 2.5, "abc" or nothing, then flour stays 50 and I see "Enter a whole number above 0."
- R13-a: Given a family of 1 or 4, when the package is chosen, then it is Small: 10, 5, 2, 2, 2.
- R13-b: Given a family of 5 or 20, when the package is chosen, then it is Large: 20, 10, 4, 4, 4.
- R14-a: Given flour is 99, when I open Stock, then flour has a "Running low" warning.
- R14-b: Given flour is 100, when I open Stock, then flour has no warning.
- R14-c: Given rice is 49 and oil is 19, when I open Stock, then both have a warning.
- R15-a: Given 10 flour, 5 rice, 2 sugar, 2 oil, 2 daal, when a Small package is taken out, then every item is 0.
- R15-b: Given flour is 5 and the other items are 100, when a Small package is taken out, then it is refused and no item changes.

## 5. Edge cases
- On a new desk all 5 items show the low warning.
- Adding stock affects only the chosen item.

## 6. Not included
- Removing or correcting stock by hand
- A history of stock arrivals

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How low is "running low"? | less than 5 large packages. |
| How do we fix a wrong quantity, or record spoiled stock? | not in this version. |
| Do you need a record of who added stock and when? | no. |
