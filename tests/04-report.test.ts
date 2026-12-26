import { describe, expect, it } from "vitest";
import { createRationDesk, type FamilyInput } from "../lib/ration-desk";

const makeFamily = (overrides: Partial<FamilyInput> = {}): FamilyInput => ({
  name: "Amina Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 3,
  income: 20000,
  ...overrides,
});

const fillStock = (desk: ReturnType<typeof createRationDesk>, qty = 200) => {
  desk.addStock("flour", qty);
  desk.addStock("rice", qty);
  desk.addStock("sugar", qty);
  desk.addStock("oil", qty);
  desk.addStock("daal", qty);
};

describe("monthly report", () => {
  it("R22-a: counts only families served in the chosen month", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ cnic: "42101-1234567-1" }));
    desk.registerFamily(makeFamily({ cnic: "42101-2345678-2" }));
    fillStock(desk);

    desk.distribute("42101-1234567-1", "2026-11-10");
    desk.distribute("42101-1234567-1", "2026-12-05");
    desk.distribute("42101-2345678-2", "2026-12-12");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.familiesServed).toBe(2);
  });

  it("R23-a: shows all 5 areas including 0 counts", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ cnic: "42101-1234567-1", area: "Orangi" }));
    desk.registerFamily(makeFamily({ cnic: "42101-2345678-2", area: "Orangi" }));
    fillStock(desk);

    desk.distribute("42101-1234567-1", "2026-12-05");
    desk.distribute("42101-2345678-2", "2026-12-12");

    expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
  });

  it("R24-a: sums items used for one Small and one Large package", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ cnic: "42101-1234567-1", members: 3, income: 20000 }));
    desk.registerFamily(makeFamily({ cnic: "42101-2345678-2", members: 5, income: 40000 }));
    fillStock(desk);

    desk.distribute("42101-1234567-1", "2026-12-05");
    desk.distribute("42101-2345678-2", "2026-12-12");

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R25-a: lists only eligible families not served in the chosen month", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ cnic: "42101-1234567-1" }));
    desk.registerFamily(makeFamily({ cnic: "42101-2345678-2" }));
    fillStock(desk);

    desk.distribute("42101-1234567-1", "2026-12-05");

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual(["42101-2345678-2"]);
  });

  it("R25-b: leaves out review and not-eligible families", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ cnic: "42101-1234567-1", members: 3, income: 30000 }));
    desk.registerFamily(makeFamily({ cnic: "42101-2345678-2", members: 3, income: 50000 }));

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([]);
  });

  it("Edge case: a month with no rations shows 0 everywhere", () => {
    const desk = createRationDesk();

    expect(desk.getMonthlyReport("2026-10")).toEqual({
      familiesServed: 0,
      byArea: {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      },
      stockUsed: {
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      },
      notServed: [],
    });
  });
});
