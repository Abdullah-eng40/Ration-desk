"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AREAS, ITEMS, createRationDesk, maskCnic, type Family, type FamilyInput, type Item, type MonthlyReport, type RationDesk, type Status } from "../lib/ration-desk";

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

const STORAGE_KEY = "ration-desk";

type FamilyForm = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const emptyForm: FamilyForm = {
  name: "",
  cnic: "",
  phone: "",
  area: "",
  members: "",
  income: "",
};

export function FamilyMessages({ message }: { message: string }) {
  if (!message) return null;

  return (
    <ul className="messages" aria-live="polite">
      {message.split("\n").map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}

export function FamilyList({ families }: { families: Family[] }) {
  return (
    <section aria-labelledby="families-heading">
      <h2 id="families-heading">Registered families</h2>
      {families.length === 0 ? (
        <p>No families registered yet.</p>
      ) : (
        <ul>
          {families.map((family) => (
            <li key={family.cnic}>
              <strong>{family.name}</strong> · {maskCnic(family.cnic)} · {family.area} · {family.members} members · {family.status.replaceAll("_", " ")}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function StockTable({ stock, lowItems }: { stock: Record<Item, number>; lowItems: Item[] }) {
  return (
    <section aria-labelledby="stock-heading">
      <h2 id="stock-heading">Stock</h2>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Quantity</th>
            <th>Unit</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item}>
              <td>{item}</td>
              <td>{stock[item]}</td>
              <td>{ITEM_UNITS[item]}</td>
              <td>{lowItems.includes(item) ? "Running low" : "OK"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function DistributionSlip({ slip, pkg }: { slip: string; pkg: Record<Item, number> }) {
  return (
    <div role="status" aria-label="Ration slip">
      <p>
        <strong>Slip {slip}</strong>
      </p>
      <ul>
        {ITEMS.map((item) => (
          <li key={item}>
            {item}: {pkg[item]} {ITEM_UNITS[item]}
          </li>
        ))}
      </ul>
    </div>
  );
}

function csvCell(value: string | number): string {
  let text = String(value);
  // Protect against spreadsheet formula execution (=, +, -, @)
  if (/^[=+\-@]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

function formatPhoneForCsv(phone: string): string {
  // R26-c: Format 03001234567 as 0300-1234567 so spreadsheets keep the leading 0.
  return /^\d{11}$/.test(phone) ? `${phone.slice(0, 4)}-${phone.slice(4)}` : phone;
}

export function reportToCsv(month: string, report: MonthlyReport, families: Family[]): string {
  const lines: string[] = [
    `Month,${csvCell(month)}`,
    `Families served,${csvCell(report.familiesServed)}`,
    "",
    "Area,Families served",
    ...AREAS.map((area) => `${csvCell(area)},${csvCell(report.byArea[area])}`),
    "",
    "Item,Used,Unit",
    ...ITEMS.map((item) => `${csvCell(item)},${csvCell(report.stockUsed[item])},${csvCell(ITEM_UNITS[item])}`),
    "",
    "Not served",
    "Name,CNIC,Area,Phone",
  ];

  for (const cnic of report.notServed) {
    const family = families.find((f) => f.cnic === cnic);
    if (!family) continue;
    lines.push(
      [
        csvCell(family.name),
        csvCell(maskCnic(family.cnic)),
        csvCell(family.area),
        csvCell(formatPhoneForCsv(family.phone)),
      ].join(","),
    );
  }

  // UTF-8 BOM so Urdu names read properly in spreadsheet apps
  return `\uFEFF${lines.join("\n")}`;
}

export function ReportSection({
  month,
  report,
  families,
  onMonthChange,
  onDownload,
}: {
  month: string;
  report: MonthlyReport;
  families: Family[];
  onMonthChange: (next: string) => void;
  onDownload: () => void;
}) {
  return (
    <section aria-labelledby="report-heading">
      <h2 id="report-heading">Monthly report</h2>
      <label>
        Month
        <input type="month" value={month} onChange={(event) => onMonthChange(event.target.value)} />
      </label>
      <p>Families served: {report.familiesServed}</p>
      <table>
        <thead>
          <tr>
            <th>Area</th>
            <th>Families served</th>
          </tr>
        </thead>
        <tbody>
          {AREAS.map((area) => (
            <tr key={area}>
              <td>{area}</td>
              <td>{report.byArea[area]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Used</th>
            <th>Unit</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item}>
              <td>{item}</td>
              <td>{report.stockUsed[item]}</td>
              <td>{ITEM_UNITS[item]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Eligible families not served</h3>
      {report.notServed.length === 0 ? (
        <p>All eligible families were served.</p>
      ) : (
        <ul>
          {report.notServed.map((cnic) => {
            const family = families.find((f) => f.cnic === cnic);
            return (
              <li key={cnic}>
                {family ? `${family.name} · ${maskCnic(family.cnic)} · ${family.area} · ${family.phone}` : maskCnic(cnic)}
              </li>
            );
          })}
        </ul>
      )}
      <button type="button" onClick={onDownload}>
        Download CSV
      </button>
    </section>
  );
}

function getSavedFamilies(desk: RationDesk): Family[] {
  const data = desk.getData();
  if (typeof data !== "object" || data === null || !("families" in data)) return [];
  const families = data.families;
  return Array.isArray(families) ? families as Family[] : [];
}

export default function Home() {
  const [desk, setDesk] = useState<RationDesk>(() => createRationDesk());
  const [form, setForm] = useState<FamilyForm>(emptyForm);
  const [message, setMessage] = useState("");
  const [savedStatus, setSavedStatus] = useState<Status | null>(null);
  const [stockItem, setStockItem] = useState<Item>("flour");
  const [stockQty, setStockQty] = useState("");
  const [stockMessage, setStockMessage] = useState("");
  const [stockSaved, setStockSaved] = useState("");
  const [pendingStock, setPendingStock] = useState<{ item: Item; quantity: number } | null>(null);
  const [distCnic, setDistCnic] = useState("");
  const [foundFamily, setFoundFamily] = useState<Family | null>(null);
  const [distMessage, setDistMessage] = useState("");
  const [issuedSlip, setIssuedSlip] = useState<{ slip: string; pkg: Record<Item, number> } | null>(null);
  const [reportMonth, setReportMonth] = useState(() => new Date().toISOString().slice(0, 7));

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setDesk(createRationDesk(JSON.parse(stored) as unknown));
    } catch {
      setMessage("Could not load saved families.");
    }
  }, []);

  function updateField(field: keyof FamilyForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage("");
    setSavedStatus(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextDesk = createRationDesk(desk.getData());
    const input: FamilyInput = {
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: form.members === "" ? Number.NaN : Number(form.members),
      income: form.income === "" ? Number.NaN : Number(form.income),
    };
    const result = nextDesk.registerFamily(input);

    if (!result.ok) {
      setMessage(result.error);
      setSavedStatus(null);
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDesk.getData()));
    } catch {
      setMessage("Could not save. Nothing was changed.");
      setSavedStatus(null);
      return;
    }

    setDesk(nextDesk);
    setForm(emptyForm);
    setMessage("");
    setSavedStatus(result.status);
  }

  function requestAddStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const quantity = stockQty.trim() === "" ? Number.NaN : Number(stockQty);
    const checkDesk = createRationDesk(desk.getData());
    const result = checkDesk.addStock(stockItem, quantity);

    if (!result.ok) {
      setStockMessage(result.error);
      setStockSaved("");
      setPendingStock(null);
      return;
    }

    setStockMessage("");
    setStockSaved("");
    setPendingStock({ item: stockItem, quantity });
  }

  function confirmAddStock() {
    if (!pendingStock) return;
    const nextDesk = createRationDesk(desk.getData());
    const result = nextDesk.addStock(pendingStock.item, pendingStock.quantity);

    if (!result.ok) {
      setStockMessage(result.error);
      setPendingStock(null);
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDesk.getData()));
    } catch {
      setStockMessage("Could not save stock. Nothing was changed.");
      setPendingStock(null);
      return;
    }

    setDesk(nextDesk);
    setStockQty("");
    setStockMessage("");
    setStockSaved(`Added ${pendingStock.quantity} ${ITEM_UNITS[pendingStock.item]} ${pendingStock.item}.`);
    setPendingStock(null);
  }

  function findFamily(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = distCnic.trim();
    setIssuedSlip(null);
    setFoundFamily(null);
    if (!/^\d{5}-\d{7}-\d$/.test(trimmed)) {
      setDistMessage("Enter the CNIC like 42101-1234567-1.");
      return;
    }
    const family = desk.getFamily(trimmed);
    if (!family) {
      setDistMessage("This CNIC is not registered.");
      return;
    }
    if (family.status === "review") {
      setDistMessage("This family needs a supervisor's check. No ration yet.");
      return;
    }
    if (family.status === "not_eligible") {
      setDistMessage("This family is not eligible for ration.");
      return;
    }
    setDistMessage("");
    setFoundFamily(family);
  }

  function giveRation() {
    if (!foundFamily) return;
    const nextDesk = createRationDesk(desk.getData());
    const result = nextDesk.distribute(foundFamily.cnic, new Date().toISOString());
    if (!result.ok) {
      setDistMessage(result.error);
      setIssuedSlip(null);
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDesk.getData()));
    } catch {
      setDistMessage("Could not save ration. Nothing was changed.");
      return;
    }
    setDesk(nextDesk);
    setDistMessage("");
    setIssuedSlip({ slip: result.slip, pkg: result.package });
    setFoundFamily(null);
  }

  function downloadReportCsv() {
    const families = getSavedFamilies(desk);
    const report = desk.getMonthlyReport(reportMonth);
    const csv = reportToCsv(reportMonth, report, families);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${reportMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <h1>Ration Desk</h1>
      <section aria-labelledby="register-heading">
        <h2 id="register-heading">Register a family</h2>
        <FamilyMessages message={message} />
        {savedStatus && <p role="status">Family saved: {savedStatus.replaceAll("_", " ")}.</p>}
        <form onSubmit={submit}>
          <label>
            Head of family
            <input value={form.name} onChange={(event) => updateField("name", event.target.value)} />
          </label>
          <label>
            CNIC
            <input value={form.cnic} onChange={(event) => updateField("cnic", event.target.value)} />
          </label>
          <label>
            Phone
            <input value={form.phone} onChange={(event) => updateField("phone", event.target.value)} />
          </label>
          <label>
            Area
            <select value={form.area} onChange={(event) => updateField("area", event.target.value)}>
              <option value="">Choose an area</option>
              {AREAS.map((area) => <option key={area} value={area}>{area}</option>)}
            </select>
          </label>
          <label>
            Family members
            <input type="number" value={form.members} onChange={(event) => updateField("members", event.target.value)} />
          </label>
          <label>
            Monthly family income (Rs)
            <input type="number" value={form.income} onChange={(event) => updateField("income", event.target.value)} />
          </label>
          <button type="submit">Save family</button>
        </form>
      </section>
      <FamilyList families={getSavedFamilies(desk)} />
      <StockTable stock={desk.getStock()} lowItems={desk.getLowStockItems()} />
      <section aria-labelledby="add-stock-heading">
        <h2 id="add-stock-heading">Add stock</h2>
        <FamilyMessages message={stockMessage} />
        {stockSaved && <p role="status">{stockSaved}</p>}
        <form onSubmit={requestAddStock}>
          <label>
            Item
            <select
              value={stockItem}
              onChange={(event) => {
                setStockItem(event.target.value as Item);
                setPendingStock(null);
                setStockMessage("");
                setStockSaved("");
              }}
            >
              {ITEMS.map((item) => (
                <option key={item} value={item}>
                  {item} ({ITEM_UNITS[item]})
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantity
            <input
              type="number"
              value={stockQty}
              onChange={(event) => {
                setStockQty(event.target.value);
                setPendingStock(null);
                setStockMessage("");
                setStockSaved("");
              }}
            />
          </label>
          <button type="submit">Add stock</button>
        </form>
        {pendingStock && (
          <div role="alertdialog" aria-label="Confirm stock addition">
            <p>
              Add {pendingStock.quantity} {ITEM_UNITS[pendingStock.item]} {pendingStock.item}?
            </p>
            <button type="button" onClick={confirmAddStock}>
              Confirm
            </button>
            <button type="button" onClick={() => setPendingStock(null)}>
              Cancel
            </button>
          </div>
        )}
      </section>
      <section aria-labelledby="distribution-heading">
        <h2 id="distribution-heading">Distribution</h2>
        <p>Today: {new Date().toISOString().slice(0, 10)}</p>
        <FamilyMessages message={distMessage} />
        <form onSubmit={findFamily}>
          <label>
            CNIC
            <input
              value={distCnic}
              onChange={(event) => {
                setDistCnic(event.target.value);
                setFoundFamily(null);
                setDistMessage("");
                setIssuedSlip(null);
              }}
            />
          </label>
          <button type="submit">Find</button>
        </form>
        {foundFamily && (
          <div>
            <p>
              <strong>{foundFamily.name}</strong> · {maskCnic(foundFamily.cnic)} · {foundFamily.members} members · {foundFamily.members >= 5 ? "Large" : "Small"} package
            </p>
            <button type="button" onClick={giveRation}>
              Give ration
            </button>
          </div>
        )}
        {issuedSlip && <DistributionSlip slip={issuedSlip.slip} pkg={issuedSlip.pkg} />}
      </section>
      <ReportSection
        month={reportMonth}
        report={desk.getMonthlyReport(reportMonth)}
        families={getSavedFamilies(desk)}
        onMonthChange={setReportMonth}
        onDownload={downloadReportCsv}
      />
    </main>
  );
}
