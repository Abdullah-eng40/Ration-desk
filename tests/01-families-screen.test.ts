import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FamilyList, FamilyMessages } from "../app/page";
import { createRationDesk, type FamilyInput } from "../lib/ration-desk";

const validFamily: FamilyInput = {
  name: "Amina Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 5,
  income: 40000,
};

describe("family screen output", () => {
  it("R9-a: shows a saved family's CNIC masked in the list", () => {
    const desk = createRationDesk();
    desk.registerFamily(validFamily);
    const family = desk.getFamily(validFamily.cnic);

    const html = renderToStaticMarkup(
      createElement(FamilyList, { families: family ? [family] : [] }),
    );

    expect(html).toContain("42101-*******-1");
    expect(html).not.toContain("42101-1234567-1");
  });

  it("R9-b: shows the duplicate message without CNIC digits", () => {
    const desk = createRationDesk();
    desk.registerFamily(validFamily);
    const result = desk.registerFamily({ ...validFamily, name: "Fatima Bibi" });
    const message = result.ok ? "" : result.error;

    const html = renderToStaticMarkup(createElement(FamilyMessages, { message }));

    expect(html).toContain("This CNIC is already registered.");
    expect(html).not.toContain("1234567");
  });

  it("R10-b: shows both phone and area errors without saving the family", () => {
    const desk = createRationDesk();
    const dataBeforeRefusal = desk.getData();
    const result = desk.registerFamily({
      ...validFamily,
      phone: "04001234567",
      area: "Clifton",
    });
    const message = result.ok ? "" : result.error;

    const html = renderToStaticMarkup(createElement(FamilyMessages, { message }));

    expect(html).toContain("Enter an 11-digit phone number that starts with 03.");
    expect(html).toContain("Choose an area from the list.");
    expect(desk.getData()).toEqual(dataBeforeRefusal);
  });
});
