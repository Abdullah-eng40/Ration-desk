"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AREAS, createRationDesk, maskCnic, type Family, type FamilyInput, type RationDesk, type Status } from "../lib/ration-desk";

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
    </main>
  );
}
