import { describe, expect, it } from "vitest";
import { createRationDesk, type FamilyInput } from "../lib/ration-desk";

const validFamily: FamilyInput = {
  name: "Amina Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 5,
  income: 40000,
};

describe("family field validation", () => {
  it("R1-a: saves a family with a name and correct details", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily(validFamily);

    expect(result.ok).toBe(true);
    expect(desk.getFamily(validFamily.cnic)?.name).toBe("Amina Bibi");
  });

  it.each(["", "   "]) (
    "R1-b: refuses an empty or space-only family name (%j)",
    (name) => {
      const desk = createRationDesk();

      const result = desk.registerFamily({ ...validFamily, name });

      expect(result).toEqual({
        ok: false,
        error: "Enter the name of the head of the family.",
      });
    },
  );

  it("R2-a: accepts a correctly formed CNIC", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily(validFamily);

    expect(result.ok).toBe(true);
  });

  it.each(["4210112345671", "42101-123456-1"]) (
    "R2-b: refuses a badly formed CNIC (%s)",
    (cnic) => {
      const desk = createRationDesk();

      const result = desk.registerFamily({ ...validFamily, cnic });

      expect(result).toEqual({
        ok: false,
        error: "Enter the CNIC like 42101-1234567-1.",
      });
    },
  );

  it("R3-a: accepts an 11-digit phone number that starts with 03", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily(validFamily);

    expect(result.ok).toBe(true);
  });

  it.each(["0300123456", "04001234567", "0300-1234567"]) (
    "R3-b: refuses an invalid phone number (%s)",
    (phone) => {
      const desk = createRationDesk();

      const result = desk.registerFamily({ ...validFamily, phone });

      expect(result).toEqual({
        ok: false,
        error: "Enter an 11-digit phone number that starts with 03.",
      });
    },
  );

  it("R4-a: accepts an area from the list", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily(validFamily);

    expect(result.ok).toBe(true);
  });

  it("R4-b: refuses an area that is not on the list", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, area: "Clifton" });

    expect(result).toEqual({
      ok: false,
      error: "Choose an area from the list.",
    });
  });

  it.each([1, 20])("R5-a: accepts %i family members", (members) => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members });

    expect(result.ok).toBe(true);
  });

  it.each([0, 21, 2.5])("R5-b: refuses %s family members", (members) => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members });

    expect(result).toEqual({
      ok: false,
      error: "Family members must be a whole number from 1 to 20.",
    });
  });

  it("R6-a: accepts monthly income as a whole number of rupees", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, income: 45000 });

    expect(result.ok).toBe(true);
  });

  it.each([-1, 45000.5, Number.NaN])(
    "R6-b: refuses invalid monthly income (%s)",
    (income) => {
      const desk = createRationDesk();

      const result = desk.registerFamily({ ...validFamily, income });

      expect(result).toEqual({
        ok: false,
        error: "Enter the monthly income as a whole number of rupees.",
      });
    },
  );

  it("R7-a: refuses a registered CNIC without adding another family", () => {
    const desk = createRationDesk();
    const firstResult = desk.registerFamily(validFamily);
    expect(firstResult.ok).toBe(true);
    const dataBeforeDuplicate = desk.getData();

    const result = desk.registerFamily({ ...validFamily, name: "Fatima Bibi" });

    expect(result).toEqual({
      ok: false,
      error: "This CNIC is already registered.",
    });
    expect(desk.getData()).toEqual(dataBeforeDuplicate);
    expect((desk.getData() as { families: unknown[] }).families).toHaveLength(1);
  });

  it("R10-a: refuses a wrong phone without changing saved data", () => {
    const desk = createRationDesk();
    const dataBeforeRefusal = desk.getData();

    const result = desk.registerFamily({ ...validFamily, phone: "04001234567" });

    expect(result).toEqual({
      ok: false,
      error: "Enter an 11-digit phone number that starts with 03.",
    });
    expect(desk.getData()).toEqual(dataBeforeRefusal);
  });
});

describe("family eligibility", () => {
  it("R8 edge: marks income just below Rs 8,000 per person eligible", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, income: 39999 });

    expect(result).toEqual({ ok: true, status: "eligible" });
  });

  it("R8-a: marks income at Rs 8,000 per person eligible", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, income: 40000 });

    expect(result).toEqual({ ok: true, status: "eligible" });
  });

  it("R8-b: marks income just above Rs 8,000 per person for review", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, income: 40001 });

    expect(result).toEqual({ ok: true, status: "review" });
  });

  it("R8-c: marks income at Rs 12,000 per person for review", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, income: 60000 });

    expect(result).toEqual({ ok: true, status: "review" });
  });

  it("R8 edge: marks income just below Rs 12,000 per person for review", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, income: 59999 });

    expect(result).toEqual({ ok: true, status: "review" });
  });

  it("R8-d: marks income just above Rs 12,000 per person not eligible", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, income: 60001 });

    expect(result).toEqual({ ok: true, status: "not_eligible" });
  });

  it("R8 edge: does not round income per person", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 3, income: 24001 });

    expect(result).toEqual({ ok: true, status: "review" });
  });
});
