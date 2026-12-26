import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReportSection, reportToCsv } from "../app/page";
import { createRationDesk, type Family } from "../lib/ration-desk";

describe("report CSV and screen", () => {
  it("R26-a/b/c: masks CNIC, formats phone with dash, and keeps UTF-8 BOM", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Malir",
      members: 3,
      income: 20000,
    });
    const report = desk.getMonthlyReport("2026-12");
    const families = (desk.getData() as { families: Family[] }).families;

    const csv = reportToCsv("2026-12", report, families);

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("42101-*******-1");
    expect(csv).not.toContain("42101-1234567-1");
    expect(csv).toContain("0300-1234567");
  });

  it("Edge cases: escapes commas/quotes and neutralizes formula prefixes", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: '=SUM(A1), "Ali"',
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 3,
      income: 20000,
    });
    const report = desk.getMonthlyReport("2026-12");
    const families = (desk.getData() as { families: Family[] }).families;

    const csv = reportToCsv("2026-12", report, families);

    expect(csv).toContain(`"'=SUM(A1), ""Ali"""`);
  });

  it("renders report totals and Download CSV button", () => {
    const desk = createRationDesk();
    const report = desk.getMonthlyReport("2026-12");
    const html = renderToStaticMarkup(
      createElement(ReportSection, {
        month: "2026-12",
        report,
        families: [],
        onMonthChange: () => {},
        onDownload: () => {},
      }),
    );

    expect(html).toContain("Families served: 0");
    expect(html).toContain("Download CSV");
  });
});
