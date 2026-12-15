/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  // R9: Hide the CNIC's middle section everywhere the saved value is displayed.
  const parts = cnic.split("-");
  if (parts.length !== 3) return "*".repeat(cnic.length);
  return `${parts[0]}-${"*".repeat(parts[1].length)}-${parts[2]}`;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  type SavedDeskData = {
    families: Family[];
    stock: Record<Item, number>;
    rations: unknown[];
    nextSlip: number;
  };

  const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

  const isSavedFamily = (value: unknown): value is Family => {
    if (!isRecord(value)) return false;

    return (
      typeof value.name === "string" &&
      typeof value.cnic === "string" &&
      typeof value.phone === "string" &&
      typeof value.area === "string" &&
      typeof value.members === "number" &&
      typeof value.income === "number" &&
      (value.status === "eligible" || value.status === "review" || value.status === "not_eligible")
    );
  };

  const savedRecord = isRecord(saved) ? saved : {};
  const savedStock = isRecord(savedRecord.stock) ? savedRecord.stock : {};
  const stock = Object.fromEntries(
    ITEMS.map((item) => [item, typeof savedStock[item] === "number" ? savedStock[item] : 0]),
  ) as Record<Item, number>;
  const state: SavedDeskData = {
    families: Array.isArray(savedRecord.families)
      ? savedRecord.families.filter(isSavedFamily).map((family) => ({ ...family }))
      : [],
    stock,
    rations: Array.isArray(savedRecord.rations) ? [...savedRecord.rations] : [],
    nextSlip:
      typeof savedRecord.nextSlip === "number" && Number.isInteger(savedRecord.nextSlip)
        ? savedRecord.nextSlip
        : 1,
  };

  const eligibility = (income: number, members: number): Status => {
    // R8: Compare totals without rounding the per-person income.
    if (income <= 8000 * members) return "eligible";
    if (income <= 12000 * members) return "review";
    return "not_eligible";
  };

  return {
    registerFamily(input) {
      const name = input.name.trim();
      const cnic = input.cnic.trim();
      const phone = input.phone.trim();
      const area = input.area.trim();
      const errors: string[] = [];

      // R1: Require a non-empty family head name.
      if (!name) errors.push("Enter the name of the head of the family.");

      // R2: Require the 5-7-1 digit CNIC format.
      if (!/^\d{5}-\d{7}-\d$/.test(cnic)) {
        errors.push("Enter the CNIC like 42101-1234567-1.");
      }

      // R3: Require 11 digits beginning with 03.
      if (!/^03\d{9}$/.test(phone)) {
        errors.push("Enter an 11-digit phone number that starts with 03.");
      }

      // R4: Restrict area to the listed neighborhoods.
      if (!AREAS.includes(area as Area)) errors.push("Choose an area from the list.");

      // R5: Require a whole member count from 1 through 20.
      if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
        errors.push("Family members must be a whole number from 1 to 20.");
      }

      // R6: Require positive whole-rupee monthly income.
      if (!Number.isInteger(input.income) || input.income <= 0) {
        errors.push("Enter the monthly income as a whole number of rupees.");
      }

      if (errors.length > 0) return { ok: false, error: errors.join("\n") };

      // R7: A valid CNIC can be registered only once, and the message reveals no CNIC digits.
      if (state.families.some((family) => family.cnic === cnic)) {
        return { ok: false, error: "This CNIC is already registered." };
      }

      const family: Family = {
        name,
        cnic,
        phone,
        area,
        members: input.members,
        income: input.income,
        status: eligibility(input.income, input.members),
      };
      state.families.push(family);

      return { ok: true, status: family.status };
    },
    getFamily(cnic) {
      const normalizedCnic = cnic.trim();
      const family = state.families.find((savedFamily) => savedFamily.cnic === normalizedCnic);
      return family ? { ...family } : undefined;
    },
    addStock() {
      return { ok: false, error: "Not built yet" };
    },
    getStock() {
      return { ...state.stock };
    },
    getLowStockItems() {
      return [];
    },
    distribute() {
      return { ok: false, error: "Not built yet" };
    },
    getMonthlyReport() {
      const byArea = Object.fromEntries(AREAS.map((area) => [area, 0])) as Record<Area, number>;
      const stockUsed = Object.fromEntries(ITEMS.map((item) => [item, 0])) as Record<Item, number>;
      return { familiesServed: 0, byArea, stockUsed, notServed: [] };
    },
    getData() {
      return {
        families: state.families.map((family) => ({ ...family })),
        stock: { ...state.stock },
        rations: [...state.rations],
        nextSlip: state.nextSlip,
      };
    },
  };
}
