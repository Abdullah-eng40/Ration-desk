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
  type RationRecord = {
    slipNo: string;
    cnic: string;
    month: string;
    package: Record<Item, number>;
  };

  type SavedDeskData = {
    families: Family[];
    stock: Record<Item, number>;
    rations: RationRecord[];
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
  const isRationRecord = (value: unknown): value is RationRecord => {
    if (!isRecord(value)) return false;
    return (
      typeof value.slipNo === "string" &&
      typeof value.cnic === "string" &&
      typeof value.month === "string" &&
      isRecord(value.package)
    );
  };

  const monthOf = (date: string): string => {
    // R18: Calendar month in Pakistan time (Asia/Karachi).
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return date.slice(0, 7);
    }
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) {
      return date.slice(0, 7);
    }
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Karachi",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(parsed);
    const year = parts.find((part) => part.type === "year")?.value ?? "";
    const month = parts.find((part) => part.type === "month")?.value ?? "";
    return `${year}-${month}`;
  };

  const state: SavedDeskData = {
    families: Array.isArray(savedRecord.families)
      ? savedRecord.families.filter(isSavedFamily).map((family) => ({ ...family }))
      : [],
    stock,
    rations: Array.isArray(savedRecord.rations)
      ? savedRecord.rations.filter(isRationRecord).map((ration) => ({
          ...ration,
          package: { ...ration.package },
        }))
      : [],
    nextSlip:
      typeof savedRecord.nextSlip === "number" && Number.isInteger(savedRecord.nextSlip)
        ? savedRecord.nextSlip
        : 1,
  };

  const SMALL_PACKAGE: Record<Item, number> = {
    flour: 10,
    rice: 5,
    sugar: 2,
    oil: 2,
    daal: 2,
  };

  const LARGE_PACKAGE: Record<Item, number> = {
    flour: 20,
    rice: 10,
    sugar: 4,
    oil: 4,
    daal: 4,
  };

  // R14: Low when less than 5 large packages remain.
  const LOW_STOCK_LIMITS: Record<Item, number> = {
    flour: 100,
    rice: 50,
    sugar: 20,
    oil: 20,
    daal: 20,
  };

  const packageFor = (members: number): Record<Item, number> => {
    // R13: Small for 1 to 4 members, Large for 5 or more.
    return members >= 5 ? { ...LARGE_PACKAGE } : { ...SMALL_PACKAGE };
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
    addStock(item, quantity) {
      // R11: Only the 5 listed items are tracked.
      if (!ITEMS.includes(item as Item)) {
        return { ok: false, error: "Choose an item from the list." };
      }
      // R12: Stock is added as a whole number above 0.
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Enter a whole number above 0." };
      }
      const key = item as Item;
      state.stock[key] += quantity;
      return { ok: true };
    },
    getStock() {
      return { ...state.stock };
    },
    getLowStockItems() {
      // R14: An item is low when below 5 large packages.
      return ITEMS.filter((item) => state.stock[item] < LOW_STOCK_LIMITS[item]);
    },
    distribute(cnic, date) {
      const normalizedCnic = cnic.trim();
      // R17 / refusal order 1: CNIC format
      if (!/^\d{5}-\d{7}-\d$/.test(normalizedCnic)) {
        return { ok: false, error: "Enter the CNIC like 42101-1234567-1." };
      }
      // R17 / refusal order 2: Not registered
      const family = state.families.find((savedFamily) => savedFamily.cnic === normalizedCnic);
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }
      // R16 / refusal order 3: Review
      if (family.status === "review") {
        return { ok: false, error: "This family needs a supervisor's check. No ration yet." };
      }
      // R16 / refusal order 4: Not eligible
      if (family.status === "not_eligible") {
        return { ok: false, error: "This family is not eligible for ration." };
      }
      // R18 / refusal order 5: Already given this calendar month (Pakistan time)
      const month = monthOf(date);
      const existing = state.rations.find(
        (ration) => ration.cnic === normalizedCnic && ration.month === month,
      );
      if (existing) {
        return {
          ok: false,
          error: `This family already got ration this month (slip ${existing.slipNo}).`,
        };
      }
      // R19 / refusal order 6: Stock short
      const pkg = packageFor(family.members);
      const shortItems = ITEMS.filter((item) => state.stock[item] < pkg[item]);
      if (shortItems.length > 0) {
        return {
          ok: false,
          error: `Not enough stock: ${shortItems.join(", ")}. Nothing was given.`,
        };
      }
      // R20: Reduce stock
      for (const item of ITEMS) {
        state.stock[item] -= pkg[item];
      }
      // R21: Unique slip number S-0001, S-0002, ...
      const slip = `S-${String(state.nextSlip).padStart(4, "0")}`;
      state.nextSlip += 1;
      state.rations.push({
        slipNo: slip,
        cnic: normalizedCnic,
        month,
        package: { ...pkg },
      });
      return { ok: true, slip, package: pkg };
    },
    getMonthlyReport(month) {
      const targetMonth = month.trim();
      const byArea = Object.fromEntries(AREAS.map((area) => [area, 0])) as Record<Area, number>;
      const stockUsed = Object.fromEntries(ITEMS.map((item) => [item, 0])) as Record<Item, number>;

      const monthRations = state.rations.filter((ration) => ration.month === targetMonth);
      const servedCnics = new Set<string>();

      for (const ration of monthRations) {
        servedCnics.add(ration.cnic);
        // R23: Count by area, keeping 0 for areas with no rations.
        const family = state.families.find((savedFamily) => savedFamily.cnic === ration.cnic);
        if (family && AREAS.includes(family.area as Area)) {
          byArea[family.area as Area] += 1;
        }
        // R24: Sum stock used for each item.
        for (const item of ITEMS) {
          stockUsed[item] += ration.package[item] ?? 0;
        }
      }

      // R25: Eligible families not served in this month, in registration order.
      const notServed = state.families
        .filter((family) => family.status === "eligible" && !servedCnics.has(family.cnic))
        .map((family) => family.cnic);

      // R22: Total families served in the month.
      return {
        familiesServed: monthRations.length,
        byArea,
        stockUsed,
        notServed,
      };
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
