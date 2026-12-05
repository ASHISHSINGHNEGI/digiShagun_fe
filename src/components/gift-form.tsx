"use client";

import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { fromLocalInput, toLocalInput } from "@/lib/format";
import type { Gift, GiftMethod, WeddingEvent } from "@/lib/types";
import { Alert, Button, Field, Input, Select, Textarea } from "./ui";

const methods: [GiftMethod, string][] = [
  ["cash", "Cash envelope"],
  ["upi", "UPI"],
  ["bank_transfer", "Bank transfer"],
  ["cheque", "Cheque"],
  ["gift_item", "Gift item (jewellery, etc.)"],
  ["other", "Other"],
];

/** Add a gift by hand (cash envelopes, cheques…) or edit an existing one. */
export function GiftForm({
  weddingId, events, gift, onDone,
}: { weddingId: string; events: WeddingEvent[]; gift?: Gift; onDone: (g: Gift) => void }) {
  const [method, setMethod] = useState<GiftMethod>(gift?.method ?? "cash");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {
      giverName: f.get("giverName") || null,
      giverPhone: f.get("giverPhone") || null,
      amount: Number(f.get("amount") || 0),
      method,
      eventId: f.get("eventId") || null,
      message: f.get("message") || null,
      itemDescription: method === "gift_item" ? f.get("itemDescription") || null : null,
      transactionRef: f.get("transactionRef") || null,
    };
    if (!gift) {
      body.received = f.get("received") !== "no";
      body.giftedAt = fromLocalInput(String(f.get("giftedAt") ?? ""));
    }
    setBusy(true); setError(null); setFields({});
    try {
      const res = gift
        ? await api<{ gift: Gift }>(`/weddings/${weddingId}/gifts/${gift.id}`, { method: "PATCH", body })
        : await api<{ gift: Gift }>(`/weddings/${weddingId}/gifts`, { body });
      onDone(res.gift);
    } catch (err) {
      if (err instanceof ApiError) { setError(err.message); setFields(err.fields); }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      {gift?.source === "guest" && (
        <Alert tone="info">This gift was reported by the guest on your page. Correct the details if they typed something wrong.</Alert>
      )}
      <Field label="From" optional hint="Leave empty for an anonymous gift" error={fields.giverName}>
        {(p) => <Input {...p} name="giverName" defaultValue={gift?.giverName ?? ""} placeholder="Sharma Uncle & family" maxLength={120} autoFocus />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="How was it given?">
          {(p) => (
            <Select {...p} value={method} onChange={(e) => setMethod(e.target.value as GiftMethod)}>
              {methods.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          )}
        </Field>
        <Field label={method === "gift_item" ? "Approx. value (₹)" : "Amount (₹)"} optional={method === "gift_item"} error={fields.amount}>
          {(p) => <Input {...p} name="amount" type="number" inputMode="numeric" min={0} step={1} defaultValue={gift?.amount || ""} placeholder="5100" required={method !== "gift_item"} />}
        </Field>
      </div>
      {method === "gift_item" && (
        <Field label="What was the gift?" error={fields.itemDescription}>
          {(p) => <Input {...p} name="itemDescription" defaultValue={gift?.itemDescription ?? ""} placeholder="Gold bangles" maxLength={200} />}
        </Field>
      )}
      {events.length > 0 && (
        <Field label="Event" optional>
          {(p) => (
            <Select {...p} name="eventId" defaultValue={gift?.eventId ?? ""}>
              <option value="">Not tagged</option>
              {events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </Select>
          )}
        </Field>
      )}
      {!gift && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status">
            {(p) => (
              <Select {...p} name="received" defaultValue="yes">
                <option value="yes">Received (counted / in bank)</option>
                <option value="no">Promised — not yet received</option>
              </Select>
            )}
          </Field>
          <Field label="When" optional>
            {(p) => <Input {...p} name="giftedAt" type="datetime-local" defaultValue={toLocalInput(new Date().toISOString())} />}
          </Field>
        </div>
      )}
      <details className="rounded-xl border border-line px-4 py-3">
        <summary className="cursor-pointer font-semibold">More details</summary>
        <div className="mt-4 flex flex-col gap-4">
          <Field label="Phone" optional hint="For sending a thank-you on WhatsApp" error={fields.giverPhone}>
            {(p) => <Input {...p} name="giverPhone" type="tel" inputMode="tel" defaultValue={gift?.giverPhone ?? ""} />}
          </Field>
          <Field label="Reference / UTR / cheque no." optional>
            {(p) => <Input {...p} name="transactionRef" defaultValue={gift?.transactionRef ?? ""} maxLength={120} />}
          </Field>
          <Field label="Note or blessing" optional>
            {(p) => <Textarea {...p} name="message" defaultValue={gift?.message ?? ""} maxLength={500} />}
          </Field>
        </div>
      </details>
      <Button type="submit" size="lg" loading={busy}>{gift ? "Save changes" : "Add to ledger"}</Button>
    </form>
  );
}
