import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StockTable } from "../app/page";
import { createRationDesk } from "../lib/ration-desk";

describe("stock screen output", () => {
  it("R11-a: new desk shows 5 items with their units, each at 0", () => {
    const desk = createRationDesk();

    const html = renderToStaticMarkup(
      createElement(StockTable, {
        stock: desk.getStock(),
        lowItems: desk.getLowStockItems(),
      }),
    );

    expect(html).toContain("flour");
    expect(html).toContain("rice");
    expect(html).toContain("sugar");
    expect(html).toContain("oil");
    expect(html).toContain("daal");
    expect(html).toContain("kg");
    expect(html).toContain("litres");
    expect(html).toContain("0");
    expect(html).toContain("Running low");
  });

  it("R14-a: shows Running low warning when flour is 99", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 99);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 20);
    desk.addStock("oil", 20);
    desk.addStock("daal", 20);

    const html = renderToStaticMarkup(
      createElement(StockTable, {
        stock: desk.getStock(),
        lowItems: desk.getLowStockItems(),
      }),
    );

    expect(html).toContain("99");
    expect(html).toContain("Running low");
  });

  it("R14-b: shows no Running low warning when all items are at or above limit (flour 100)", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 100);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 20);
    desk.addStock("oil", 20);
    desk.addStock("daal", 20);

    const html = renderToStaticMarkup(
      createElement(StockTable, {
        stock: desk.getStock(),
        lowItems: desk.getLowStockItems(),
      }),
    );

    expect(html).toContain("100");
    expect(html).not.toContain("Running low");
  });
});
