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

const fillStock = (desk: ReturnType<typeof createRationDesk>, qty = 100) => {
  desk.addStock("flour", qty);
  desk.addStock("rice", qty);
  desk.addStock("sugar", qty);
  desk.addStock("oil", qty);
  desk.addStock("daal", qty);
};

describe("distribution rules", () => {
  it("R16-a: gives ration to an eligible family of 3 when stock is enough", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ members: 3, income: 24000 }));
    fillStock(desk);

    const result = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(result.ok).toBe(true);
  });

  it("R16-b: refuses a review family and changes nothing", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ members: 3, income: 30000 }));
    fillStock(desk);
    const before = desk.getData();

    const result = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(result).toEqual({
      ok: false,
      error: "This family needs a supervisor's check. No ration yet.",
    });
    expect(desk.getData()).toEqual(before);
  });

  it("R16-c: refuses a not-eligible family and changes nothing", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ members: 3, income: 50000 }));
    fillStock(desk);
    const before = desk.getData();

    const result = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(result).toEqual({
      ok: false,
      error: "This family is not eligible for ration.",
    });
    expect(desk.getData()).toEqual(before);
  });

  it("R17-a: refuses an unregistered CNIC", () => {
    const desk = createRationDesk();
    fillStock(desk);

    const result = desk.distribute("42101-7654321-3", "2026-12-14");

    expect(result).toEqual({
      ok: false,
      error: "This CNIC is not registered.",
    });
  });

  it("R18-a: refuses a second ration in the same month and shows the first slip number", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily());
    fillStock(desk);
    const first = desk.distribute("42101-1234567-1", "2026-12-02");
    expect(first.ok).toBe(true);

    const second = desk.distribute("42101-1234567-1", "2026-12-30");

    expect(second).toEqual({
      ok: false,
      error: "This family already got ration this month (slip S-0001).",
    });
  });

  it("R18-b: allows ration again on 1 January 2027 at 00:30 Pakistan time (2026-12-31T19:30:00.000Z)", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily());
    fillStock(desk);
    desk.distribute("42101-1234567-1", "2026-12-31");

    const next = desk.distribute("42101-1234567-1", "2026-12-31T19:30:00.000Z");

    expect(next.ok).toBe(true);
  });

  it("R19-a: gives a Large package to an eligible family of 5", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ members: 5, income: 40000 }));
    fillStock(desk);

    const result = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.package).toEqual({
        flour: 20,
        rice: 10,
        sugar: 4,
        oil: 4,
        daal: 4,
      });
    }
  });

  it("R19-b: refuses when oil is short, changes no stock, and uses no slip", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ members: 5, income: 40000 }));
    desk.addStock("flour", 100);
    desk.addStock("rice", 100);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 3);
    desk.addStock("daal", 100);
    const before = desk.getData();

    const result = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(result).toEqual({
      ok: false,
      error: "Not enough stock: oil. Nothing was given.",
    });
    expect(desk.getData()).toEqual(before);
  });

  it("R20-a: reduces stock correctly when a family of 3 gets ration", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ members: 3, income: 24000 }));
    fillStock(desk, 50);

    desk.distribute("42101-1234567-1", "2026-12-14");

    expect(desk.getStock()).toEqual({
      flour: 40,
      rice: 45,
      sugar: 48,
      oil: 48,
      daal: 48,
    });
  });

  it("R21-a: numbers slips S-0001 and S-0002", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ cnic: "42101-1234567-1" }));
    desk.registerFamily(makeFamily({ cnic: "42101-7654321-3" }));
    fillStock(desk);

    const first = desk.distribute("42101-1234567-1", "2026-12-14");
    const second = desk.distribute("42101-7654321-3", "2026-12-14");

    expect(first.ok && first.slip).toBe("S-0001");
    expect(second.ok && second.slip).toBe("S-0002");
  });

  it("R21-b: a refused attempt does not consume a slip number", () => {
    const desk = createRationDesk();
    desk.registerFamily(makeFamily({ cnic: "42101-1234567-1" }));
    desk.registerFamily(makeFamily({ cnic: "42101-7654321-3" }));
    fillStock(desk);

    const first = desk.distribute("42101-1234567-1", "2026-12-14");
    const refused = desk.distribute("42101-1234567-1", "2026-12-15");
    const second = desk.distribute("42101-7654321-3", "2026-12-15");

    expect(first.ok && first.slip).toBe("S-0001");
    expect(refused.ok).toBe(false);
    expect(second.ok && second.slip).toBe("S-0002");
  });
});
