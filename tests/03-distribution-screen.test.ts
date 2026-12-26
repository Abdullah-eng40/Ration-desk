import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DistributionSlip } from "../app/page";
import { createRationDesk } from "../lib/ration-desk";

describe("distribution screen output", () => {
  it("R19-a: slip shows the Large package for a family of 5", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 5,
      income: 40000,
    });
    desk.addStock("flour", 100);
    desk.addStock("rice", 100);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 100);
    desk.addStock("daal", 100);

    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const html = renderToStaticMarkup(
      createElement(DistributionSlip, {
        slip: result.slip,
        pkg: result.package,
      }),
    );

    expect(html).toContain("S-0001");
    expect(html).toContain("flour: 20 kg");
    expect(html).toContain("rice: 10 kg");
    expect(html).toContain("sugar: 4 kg");
    expect(html).toContain("oil: 4 litres");
    expect(html).toContain("daal: 4 kg");
  });

  it("Edge case: pressing give twice quickly gives only one ration", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 5,
      income: 40000,
    });
    desk.addStock("flour", 100);
    desk.addStock("rice", 100);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 100);
    desk.addStock("daal", 100);

    const first = desk.distribute("42101-1234567-1", "2026-12-14");
    const second = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
    expect(desk.getStock().flour).toBe(80);
  });
});
