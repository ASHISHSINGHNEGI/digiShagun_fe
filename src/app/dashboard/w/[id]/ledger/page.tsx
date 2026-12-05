"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import useSWR from "swr";
import { GiftForm } from "@/components/gift-form";
import {
  Alert, Badge, Button, Card, EmptyState, Input, Modal, PageLoader, Select, StatusBadge, useToast,
} from "@/components/ui";
import { useWedding } from "@/components/wedding-context";
import { api, ApiError, fetcher } from "@/lib/api";
import { dateTime, inr, num } from "@/lib/format";
import { downloadLedgerPdf } from "@/lib/pdf";
import { METHOD_LABEL } from "@/lib/site";
import type { Gift, GiftStatus, WeddingEvent } from "@/lib/types";

type Sort = "newest" | "oldest" | "amount";

export default function LedgerPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Ledger />
    </Suspense>
  );
}

function Ledger() {
  const { id, wedding } = useWedding();
  const toast = useToast();
  const params = useSearchParams();
  const gifts = useSWR<{ gifts: Gift[] }>(`/weddings/${id}/gifts`, fetcher, { refreshInterval: 30_000 });
  const events = useSWR<{ events: WeddingEvent[] }>(`/weddings/${id}/events`, fetcher);

  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | GiftStatus | "received">((params.get("status") as GiftStatus) ?? "");
  const [eventId, setEventId] = useState("");
  const [method, setMethod] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Gift | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Gift | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const evs = useMemo(() => events.data?.events ?? [], [events.data]);
  const eventName = useMemo(() => new Map(evs.map((e) => [e.id, e.name])), [evs]);
  const all = useMemo(() => gifts.data?.gifts ?? [], [gifts.data]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const rows = all.filter((g) => {
      if (status === "received" ? !(g.status === "manual" || g.status === "verified") : status && g.status !== status) return false;
      if (eventId && (eventId === "none" ? g.eventId : g.eventId !== eventId)) return false;
      if (method && g.method !== method) return false;
      if (needle && !`${g.giverName ?? ""} ${g.message ?? ""} ${g.itemDescription ?? ""} ${g.giverPhone ?? ""}`.toLowerCase().includes(needle)) return false;
      return true;
    });
    return rows.sort((a, b) =>
      sort === "amount" ? b.amount - a.amount : sort === "oldest" ? a.giftedAt.localeCompare(b.giftedAt) : b.giftedAt.localeCompare(a.giftedAt),
    );
  }, [all, q, status, eventId, method, sort]);

  const received = filtered.filter((g) => g.status === "manual" || g.status === "verified");
  const pending = filtered.filter((g) => g.status === "pending");
  const sum = (a: Gift[]) => a.reduce((t, g) => t + g.amount, 0);

  function replaceGift(g: Gift) {
    gifts.mutate((d) => d && { gifts: d.gifts.map((x) => (x.id === g.id ? g : x)) }, { revalidate: false });
  }

  async function setGiftStatus(g: Gift, s: GiftStatus) {
    setBusy(g.id);
    try {
      const res = await api<{ gift: Gift }>(`/weddings/${id}/gifts/${g.id}`, { method: "PATCH", body: { status: s } });
      replaceGift(res.gift);
      toast(s === "manual" ? "Marked as received 🙏" : s === "rejected" ? "Marked as not received" : "Moved back to awaiting");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Couldn't update", "error");
    } finally {
      setBusy(null);
    }
  }

  async function bulkReceive() {
    setBusy("bulk");
    try {
      const res = await api<{ updated: number }>(`/weddings/${id}/gifts/bulk-status`, { body: { ids: [...selected], status: "manual" } });
      toast(`${res.updated} gift${res.updated === 1 ? "" : "s"} marked received`);
      setSelected(new Set());
      await gifts.mutate();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Couldn't update", "error");
    } finally {
      setBusy(null);
    }
  }

  async function doDelete(g: Gift) {
    setBusy(g.id);
    try {
      await api(`/weddings/${id}/gifts/${g.id}`, { method: "DELETE" });
      gifts.mutate((d) => d && { gifts: d.gifts.filter((x) => x.id !== g.id) }, { revalidate: false });
      toast("Gift removed from the ledger");
      setConfirmDelete(null);
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Couldn't delete", "error");
    } finally {
      setBusy(null);
    }
  }

  if (gifts.error) return <Alert tone="error">{gifts.error.message}</Alert>;
  if (!gifts.data) return <PageLoader />;

  const toggle = (gid: string) =>
    setSelected((s) => { const n = new Set(s); if (n.has(gid)) n.delete(gid); else n.add(gid); return n; });
  const selectablePending = filtered.filter((g) => g.status === "pending");

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl font-bold">Gift ledger</h2>
          <p className="text-muted">Private to your family. Guests never see this.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setAdding(true)}>+ Add gift</Button>
          <a href={`/api/v1/weddings/${id}/gifts/export.csv`} className="inline-flex min-h-12 items-center rounded-xl border border-line-strong bg-paper px-4 font-semibold text-maroon-700 hover:bg-maroon-50">
            CSV
          </a>
          <Button
            variant="secondary"
            loading={busy === "pdf"}
            onClick={async () => { setBusy("pdf"); try { await downloadLedgerPdf(wedding, evs, filtered); } finally { setBusy(null); } }}
          >
            PDF
          </Button>
        </div>
      </div>

      <Alert tone="info">
        <b>How confirmation works:</b> when a guest sends Shagun from your page it shows as <b>awaiting confirmation</b> — like an envelope you
        haven&apos;t counted yet. Check your bank or UPI app, then tap <b>Mark received</b>. Only received gifts count in your totals.
      </Alert>

      {/* Filters — one row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input placeholder="Search name or message…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" className="lg:col-span-1" />
        <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Status">
          <option value="">All statuses</option>
          <option value="pending">Awaiting confirmation</option>
          <option value="received">Received</option>
          <option value="rejected">Not received</option>
        </Select>
        <Select value={eventId} onChange={(e) => setEventId(e.target.value)} aria-label="Event">
          <option value="">All events</option>
          {evs.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          <option value="none">Not tagged</option>
        </Select>
        <Select value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Method">
          <option value="">All methods</option>
          {Object.entries(METHOD_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="amount">Largest amount</option>
        </Select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3 border border-line">
        <p>
          <b>{num(filtered.length)}</b> shown · Received <b className="tabular-nums">{inr(sum(received))}</b> · Awaiting <b className="tabular-nums">{inr(sum(pending))}</b>
        </p>
        {selectablePending.length > 0 && (
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox" className="size-5 accent-maroon-700"
                checked={selectablePending.every((g) => selected.has(g.id))}
                onChange={(e) => setSelected(e.target.checked ? new Set(selectablePending.map((g) => g.id)) : new Set())}
              />
              Select all awaiting
            </label>
            {selected.size > 0 && (
              <Button size="sm" loading={busy === "bulk"} onClick={bulkReceive}>Mark {selected.size} received</Button>
            )}
          </div>
        )}
      </div>

      {all.length === 0 ? (
        <EmptyState title="No gifts yet" action={<Button onClick={() => setAdding(true)} className="mt-2">Add a cash envelope</Button>}>
          Gifts guests send from your wedding page appear here automatically. Add cash, cheques and gift items yourself.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-muted">No gifts match these filters.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((g) => (
            <li key={g.id}>
              <Card className="p-4 sm:p-5">
                <div className="flex gap-3">
                  {g.status === "pending" && (
                    <input
                      type="checkbox" className="mt-1.5 size-5 shrink-0 accent-maroon-700"
                      checked={selected.has(g.id)} onChange={() => toggle(g.id)}
                      aria-label={`Select gift from ${g.giverName ?? "anonymous"}`}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-lg font-semibold">{g.giverName ?? "Anonymous guest"}</p>
                        <p className="text-[0.95rem] text-muted">
                          {dateTime(g.giftedAt)} · {METHOD_LABEL[g.method]}
                          {g.eventId && eventName.get(g.eventId) ? ` · ${eventName.get(g.eventId)}` : ""}
                          {g.source === "guest" ? " · sent from your page" : ""}
                          {g.giverPhone ? ` · ${g.giverPhone}` : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-3xl font-bold tabular-nums">{g.amount ? inr(g.amount) : "—"}</p>
                        {g.itemDescription && <p className="text-muted">{g.itemDescription}</p>}
                      </div>
                    </div>
                    {g.message && <p className="mt-2 italic text-ink/80">“{g.message}”</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <StatusBadge status={g.status} />
                      {g.status === "pending" && g.guestConfirmed && <Badge className="bg-gold-100 text-gold-700">Guest says paid</Badge>}
                      {g.thankedAt && <Badge className="bg-maroon-50 text-maroon-700">Thanked</Badge>}
                      {g.transactionRef && <span className="text-sm text-muted">Ref: {g.transactionRef}</span>}
                      <span className="flex-1" />
                      {g.status === "pending" && (
                        <>
                          <Button size="sm" loading={busy === g.id} onClick={() => setGiftStatus(g, "manual")}>Mark received</Button>
                          <Button size="sm" variant="ghost" disabled={busy === g.id} onClick={() => setGiftStatus(g, "rejected")}>Not received</Button>
                        </>
                      )}
                      {(g.status === "rejected" || (g.status === "manual" && g.source === "guest")) && (
                        <Button size="sm" variant="ghost" disabled={busy === g.id} onClick={() => setGiftStatus(g, "pending")}>Undo</Button>
                      )}
                      {g.status !== "verified" && <Button size="sm" variant="ghost" onClick={() => setEditing(g)}>Edit</Button>}
                      <Button size="sm" variant="ghost" className="text-bad hover:bg-bad-bg" onClick={() => setConfirmDelete(g)}>Delete</Button>
                    </div>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a gift">
        <GiftForm
          weddingId={id}
          events={evs}
          onDone={(g) => {
            gifts.mutate((d) => d && { gifts: [g, ...d.gifts] }, { revalidate: false });
            setAdding(false);
            toast("Added to the ledger");
          }}
        />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit gift">
        {editing && (
          <GiftForm weddingId={id} events={evs} gift={editing} onDone={(g) => { replaceGift(g); setEditing(null); toast("Saved"); }} />
        )}
      </Modal>
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Remove this gift?">
        {confirmDelete && (
          <div className="flex flex-col gap-4">
            <p>
              {confirmDelete.giverName ?? "Anonymous"} · {inr(confirmDelete.amount)}. This removes it from your ledger and totals.
              The removal is recorded in the activity log.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setConfirmDelete(null)}>Keep it</Button>
              <Button variant="danger" loading={busy === confirmDelete.id} onClick={() => doDelete(confirmDelete)}>Remove</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
