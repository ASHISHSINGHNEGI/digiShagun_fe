"use client";

import { useMemo, useState, type FormEvent } from "react";
import useSWR from "swr";
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Modal, PageLoader, Select, Textarea, useToast } from "@/components/ui";
import { useWedding } from "@/components/wedding-context";
import { api, ApiError, fetcher } from "@/lib/api";
import type { Guest } from "@/lib/types";

const SIDE = { bride: "Bride's side", groom: "Groom's side", both: "Both" } as const;
const RSVP = { unknown: "Not replied", yes: "Coming", no: "Not coming", maybe: "Maybe" } as const;

/** Very small CSV parser (handles quoted cells). First row = headers. */
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let cell = "", row: string[] = [], q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === "," || ch === "\t") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const clean = rows.filter((r) => r.some((c) => c.trim()));
  if (!clean.length) return [];
  const header = clean[0]!.map((h) => h.trim().toLowerCase());
  const looksLikeHeader = header.includes("name");
  const keys = looksLikeHeader ? header : ["name", "phone", "email", "side", "relation"];
  return (looksLikeHeader ? clean.slice(1) : clean).map((r) => {
    const o: Record<string, string> = {};
    keys.forEach((k, i) => { const v = r[i]?.trim(); if (v) o[k] = v; });
    if (o.side) o.side = o.side.toLowerCase().startsWith("b") && o.side.toLowerCase().includes("ride") ? "bride" : o.side.toLowerCase().startsWith("g") ? "groom" : o.side.toLowerCase() === "both" ? "both" : "";
    if (!o.side) delete o.side;
    return o;
  });
}

export default function GuestsPage() {
  const { id, limits, refresh } = useWedding();
  const toast = useToast();
  const { data, error, mutate } = useSWR<{ guests: Guest[] }>(`/weddings/${id}/guests`, fetcher);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Guest | "new" | null>(null);
  const [importing, setImporting] = useState(false);

  const guests = useMemo(() => data?.guests ?? [], [data]);
  const shown = guests.filter((g) => `${g.name} ${g.phone ?? ""} ${g.relation ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  async function remove(g: Guest) {
    if (!confirm(`Remove ${g.name} from the guest list?`)) return;
    await api(`/weddings/${id}/guests/${g.id}`, { method: "DELETE" });
    await mutate(); await refresh();
  }

  if (error) return <Alert tone="error">{error.message}</Alert>;
  if (!data) return <PageLoader />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl font-bold">Guest list</h2>
          <p className="text-muted">Private to your family · {guests.length} of {limits.guests} on your plan</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setImporting(true)}>Import list</Button>
          <Button onClick={() => setEditing("new")}>+ Add guest</Button>
        </div>
      </div>

      {guests.length === 0 ? (
        <EmptyState title="Your guest list is empty">
          Optional — keep track of who&apos;s invited, their phone numbers for thank-yous, and RSVPs. Paste from Excel or Google Sheets to add many at once.
        </EmptyState>
      ) : (
        <>
          <Input placeholder="Search guests…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search guests" className="max-w-md" />
          <Card className="p-0">
            <ul className="divide-y divide-line">
              {shown.map((g) => (
                <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <p className="font-semibold">{g.name}</p>
                    <p className="text-[0.95rem] text-muted">{[g.relation, g.side ? SIDE[g.side] : null, g.phone].filter(Boolean).join(" · ") || "—"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={g.rsvp === "yes" ? "bg-ok-bg text-ok" : g.rsvp === "no" ? "bg-bad-bg text-bad" : "bg-ivory text-muted"}>{RSVP[g.rsvp]}</Badge>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(g)}>Edit</Button>
                    <Button size="sm" variant="ghost" className="text-bad" onClick={() => remove(g)}>Remove</Button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Add guest" : "Edit guest"}>
        {editing && (
          <GuestForm
            weddingId={id}
            guest={editing === "new" ? null : editing}
            onDone={async () => { setEditing(null); await mutate(); await refresh(); toast("Saved"); }}
          />
        )}
      </Modal>
      <Modal open={importing} onClose={() => setImporting(false)} title="Import guests" wide>
        <ImportForm weddingId={id} onDone={async (n) => { setImporting(false); await mutate(); await refresh(); toast(`${n} guests imported`); }} />
      </Modal>
    </div>
  );
}

function GuestForm({ weddingId, guest, onDone }: { weddingId: string; guest: Guest | null; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      name: f.get("name"), phone: f.get("phone") || null, email: f.get("email") || null,
      side: f.get("side") || null, relation: f.get("relation") || null, rsvp: f.get("rsvp"), notes: f.get("notes") || null,
    };
    setBusy(true); setError(null); setFields({});
    try {
      if (guest) await api(`/weddings/${weddingId}/guests/${guest.id}`, { method: "PATCH", body });
      else await api(`/weddings/${weddingId}/guests`, { body });
      onDone();
    } catch (err) {
      if (err instanceof ApiError) { setError(err.message); setFields(err.fields); }
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Name" error={fields.name}>{(p) => <Input {...p} name="name" defaultValue={guest?.name} required autoFocus maxLength={120} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone" optional error={fields.phone}>{(p) => <Input {...p} name="phone" type="tel" defaultValue={guest?.phone ?? ""} />}</Field>
        <Field label="Email" optional error={fields.email}>{(p) => <Input {...p} name="email" type="email" defaultValue={guest?.email ?? ""} />}</Field>
        <Field label="Side" optional>
          {(p) => (
            <Select {...p} name="side" defaultValue={guest?.side ?? ""}>
              <option value="">—</option>
              {Object.entries(SIDE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Relation" optional>{(p) => <Input {...p} name="relation" defaultValue={guest?.relation ?? ""} placeholder="Mama ji, college friend…" maxLength={60} />}</Field>
        <Field label="RSVP">
          {(p) => (
            <Select {...p} name="rsvp" defaultValue={guest?.rsvp ?? "unknown"}>
              {Object.entries(RSVP).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Notes" optional>{(p) => <Textarea {...p} name="notes" defaultValue={guest?.notes ?? ""} maxLength={500} rows={2} />}</Field>
      <Button type="submit" loading={busy}>{guest ? "Save" : "Add guest"}</Button>
    </form>
  );
}

function ImportForm({ weddingId, onDone }: { weddingId: string; onDone: (n: number) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const rows = useMemo(() => parseCsv(text), [text]);
  async function submit() {
    setBusy(true); setResult(null);
    try {
      const r = await api<{ imported: number; skippedOverLimit: number; errors: { row: number; message: string }[] }>(
        `/weddings/${weddingId}/guests/import`, { body: { rows } },
      );
      if (r.errors.length || r.skippedOverLimit) {
        setResult(`Imported ${r.imported}. ${r.skippedOverLimit ? `${r.skippedOverLimit} skipped (plan limit). ` : ""}${r.errors.map((e) => `Row ${e.row}: ${e.message}`).join("; ")}`);
      } else onDone(r.imported);
    } catch (e) {
      setResult(e instanceof ApiError ? e.message : "Import failed");
    } finally { setBusy(false); }
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted">
        Copy rows from Excel / Google Sheets (or a CSV file) and paste below. Columns: <b>name, phone, email, side, relation</b>. A header row is optional.
      </p>
      <Textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={"name,phone,side,relation\nSita Sharma,9876543210,bride,Mausi"} aria-label="Guest rows" />
      <label className="font-semibold text-maroon-700">
        …or choose a CSV file{" "}
        <input type="file" accept=".csv,text/csv" className="text-base font-normal" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); }} />
      </label>
      {result && <Alert tone="warn">{result}</Alert>}
      <Button onClick={submit} loading={busy} disabled={!rows.length}>Import {rows.length || ""} guests</Button>
    </div>
  );
}
