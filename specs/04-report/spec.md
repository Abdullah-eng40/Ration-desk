# Spec: Monthly report

- Feature: 04 Monthly report
- Status: Done

## 1. Goal
At the end of the month the desk can see how many families it helped, what was used and who was missed.

## 2. User stories
- As a supervisor, I want totals for a month, so that I know how many families we helped.
- As a supervisor, I want a list of eligible families we missed, so that we can contact them.
- As a supervisor, I want a CSV file, so that I can share the report.

## 3. Rules
- R22: Show how many families got ration in the chosen month.
- R23: Show that number for each area, including areas with 0.
- R24: Show how much of each item was used in the month.
- R25: List the eligible families that did not get ration in the month. Only families registered by the end of that month are listed.
- R26: The report can be downloaded as a CSV file named ration-report-YYYY-MM.csv, with all of R22 to R25. CNICs are masked (R9).

## 4. Acceptance criteria
- R22-a: Given 2 families got ration in December 2026 and 1 in November, when I choose December, then the total is 2.
- R23-a: Given those 2 December families live in Orangi, when I choose December, then Orangi is 2 and Naya Nazimabad, Korangi, Lyari and Malir are 0.
- R24-a: Given one Small and one Large package in December, then used is flour 30, rice 15, sugar 6, oil 6, daal 6.
- R25-a: Given eligible families A and B, and only A got ration in December, when I choose December, then only B is listed.
- R25-b: Given a review family and a not-eligible family, when I choose any month, then neither is listed.
- R25-c: Given a family registered in December 2026, when I choose November 2026, then it is not listed.
- R26-a: Given the December report, when I press Download, then I get ration-report-2026-12.csv with the same numbers as the screen.
- R26-b: Given a listed family with CNIC 42101-1234567-1, when I open the file, then it shows 42101-\*\*\*\*\*\*\*-1.
- R26-c: Given a listed family with phone 03001234567, when I open the file, then it shows 0300-1234567, so a spreadsheet keeps the first 0.

## 5. Edge cases
- A month with no rations shows 0 everywhere.
- A name with a comma or quote stays in one column.
- A name that starts with =, +, - or @ is shown as text, not run as a formula.
- Names written in Urdu read correctly in the file.

## 6. Not included
- Charts
- Printing
- Sending the report by SMS or WhatsApp

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can we look at past months? | Yes, any month; the current month shows first. |
| What details do you need for missed families? | Name, masked CNIC, area, phone. |
| Does the CSV need the full CNIC? | YES. |
