import { describe, expect, it } from "vitest";
import { createRationDesk, type FamilyInput } from "../lib/ration-desk";

const makeEligibleFamily = (members: number, cnic = "42101-1234567-1"): FamilyInput => ({
  name: "Amina Bibi",
  cnic,
  phone: "03001234567",
  area: "Orangi",
  members,
  income: 8000 * members,
});

describe("adding stock", () => {
  it("R12-a: adds stock twice and updates only the chosen item", () => {
    const desk = createRationDesk();

    const first = desk.addStock("flour", 50);
    const second = desk.addStock("flour", 25);

    expect(first).toEqual({ ok: true });
    expect(second).toEqual({ ok: true });
    expect(desk.getStock()).toEqual({
      flour: 75,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it.each([0, -5, 2.5, Number.NaN])(
    "R12-b: refuses bad quantity (%s) and leaves stock unchanged",
    (quantity) => {
      const desk = createRationDesk();
      desk.addStock("flour", 50);

      const result = desk.addStock("flour", quantity);

      expect(result).toEqual({
        ok: false,
        error: "Enter a whole number above 0.",
      });
      expect(desk.getStock().flour).toBe(50);
    },
  );
});

describe("package sizes", () => {
  it.each([1, 4])(
    "R13-a: family of %i gets a Small package (10, 5, 2, 2, 2)",
    (members) => {
      const desk = createRationDesk();
      const family = makeEligibleFamily(members);
      desk.registerFamily(family);
      desk.addStock("flour", 20);
      desk.addStock("rice", 10);
      desk.addStock("sugar", 4);
      desk.addStock("oil", 4);
      desk.addStock("daal", 4);

      const result = desk.distribute(family.cnic, "2026-12-14");

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.package).toEqual({
          flour: 10,
          rice: 5,
          sugar: 2,
          oil: 2,
          daal: 2,
        });
      }
    },
  );

  it.each([5, 20])(
    "R13-b: family of %i gets a Large package (20, 10, 4, 4, 4)",
    (members) => {
      const desk = createRationDesk();
      const family = makeEligibleFamily(members);
      desk.registerFamily(family);
      desk.addStock("flour", 20);
      desk.addStock("rice", 10);
      desk.addStock("sugar", 4);
      desk.addStock("oil", 4);
      desk.addStock("daal", 4);

      const result = desk.distribute(family.cnic, "2026-12-14");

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
    },
  );
});

describe("low stock warnings", () => {
  it("R11-a: starts with all 5 items at 0 and all marked low", () => {
    const desk = createRationDesk();

    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R14-a: marks flour low when below 100 (99)", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 99);

    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-b: does not mark flour low when at 100", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 100);

    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-c: marks rice low at 49 and oil low at 19", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 100);
    desk.addStock("rice", 49);
    desk.addStock("sugar", 20);
    desk.addStock("oil", 19);
    desk.addStock("daal", 20);

    expect(desk.getLowStockItems()).toEqual(["rice", "oil"]);
  });
});

describe("taking out a package", () => {
  it("R15-a: takes exactly all stock for a Small package leaving 0", () => {
    const desk = createRationDesk();
    const family = makeEligibleFamily(4);
    desk.registerFamily(family);
    desk.addStock("flour", 10);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);
    desk.addStock("daal", 2);

    const result = desk.distribute(family.cnic, "2026-12-14");

    expect(result.ok).toBe(true);
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R15-b: refuses when one item is short and leaves all stock unchanged", () => {
    const desk = createRationDesk();
    const family = makeEligibleFamily(4);
    desk.registerFamily(family);
    desk.addStock("flour", 5);
    desk.addStock("rice", 100);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 100);
    desk.addStock("daal", 100);

    const result = desk.distribute(family.cnic, "2026-12-14");

    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({
      flour: 5,
      rice: 100,
      sugar: 100,
      oil: 100,
      daal: 100,
    });
  });
});
