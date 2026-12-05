"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useRef, useState, type FormEvent } from "react";
import useSWR from "swr";
import { QrCode } from "@/components/qr";
import { UpiMark } from "@/components/upi-mark";
import {
  Alert, Button, ButtonLink, Card, Field, Input, Modal, PageLoader, Textarea, useToast,
} from "@/components/ui";
import { useWedding } from "@/components/wedding-context";
import { api, ApiError, fetcher } from "@/lib/api";
import { dateTime, fromLocalInput, inr, toLocalInput } from "@/lib/format";
import { weddingUrl } from "@/lib/site";
import type { Theme, Wedding, WeddingEvent } from "@/lib/types";
import { upiUri, VPA_RE } from "@/lib/upi";

export default function PageEditor() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Editor />
    </Suspense>
  );
}

function useSave() {
  const { id, refresh } = useWedding();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  async function save(body: Record<string, unknown>, msg = "Saved") {
    setBusy(true); setFields({}); setError(null);
    try {
      await api<{ wedding: Wedding }>(`/weddings/${id}`, { method: "PATCH", body });
      await refresh();
      toast(msg);
      return true;
    } catch (e) {
      if (e instanceof ApiError) { setFields(e.fields); setError(e.message); }
      return false;
    } finally { setBusy(false); }
  }
  return { busy, fields, error, save };
}

function Editor() {
  const welcome = useSearchParams().get("welcome");
  const { wedding } = useWedding();
  return (
    <div className="flex flex-col gap-6">
      {welcome && (
        <Alert tone="success">
          <b>Your wedding is created! 🎉</b> Add your events and the UPI ID where Shagun should go, then choose a plan and publish.
        </Alert>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold">Page &amp; events</h2>
        {wedding.isLive && (
          <ButtonLink href={`/w/${wedding.slug}`} target="_blank" variant="secondary" size="sm">View live page ↗</ButtonLink>
        )}
      </div>
      <DetailsCard />
      <CoverCard />
      <UpiCard />
      <EventsCard />
      <PublishCard />
    </div>
  );
}

const themes: { id: Theme; name: string; color: string }[] = [
  { id: "maroon", name: "Maroon & gold", color: "#7a1f2b" },
  { id: "marigold", name: "Marigold", color: "#b4500f" },
  { id: "emerald", name: "Emerald", color: "#1f5e4a" },
];

function DetailsCard() {
  const { wedding: w } = useWedding();
  const { busy, fields, error, save } = useSave();
  const [theme, setTheme] = useState<Theme>(w.theme);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    save({
      partnerOne: f.get("partnerOne"), partnerTwo: f.get("partnerTwo"),
      headline: f.get("headline") || null, message: f.get("message") || null,
      weddingDate: f.get("weddingDate") || null, city: f.get("city") || null, theme,
    });
  };
  return (
    <Card>
      <h3 className="mb-4 text-2xl font-semibold">Wedding details</h3>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {error && <Alert tone="error">{error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Bride / Partner" error={fields.partnerOne}>{(p) => <Input {...p} name="partnerOne" defaultValue={w.partnerOne} required maxLength={60} />}</Field>
          <Field label="Groom / Partner" error={fields.partnerTwo}>{(p) => <Input {...p} name="partnerTwo" defaultValue={w.partnerTwo} required maxLength={60} />}</Field>
          <Field label="Wedding date" optional error={fields.weddingDate}>{(p) => <Input {...p} name="weddingDate" type="date" defaultValue={w.weddingDate ?? ""} />}</Field>
          <Field label="City" optional error={fields.city}>{(p) => <Input {...p} name="city" defaultValue={w.city ?? ""} maxLength={80} />}</Field>
        </div>
        <Field label="Headline" optional hint="A line under your names, e.g. “Together with our families, we invite you…”" error={fields.headline}>
          {(p) => <Input {...p} name="headline" defaultValue={w.headline ?? ""} maxLength={140} />}
        </Field>
        <Field label="A message for your guests" optional error={fields.message}>
          {(p) => <Textarea {...p} name="message" rows={4} defaultValue={w.message ?? ""} maxLength={2000} placeholder="Your blessings mean the world to us. If you can't join in person, you can send your Shagun below." />}
        </Field>
        <fieldset>
          <legend className="mb-2 font-semibold">Colour theme</legend>
          <div className="flex flex-wrap gap-3">
            {themes.map((t) => (
              <label key={t.id} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border-2 px-4 py-2.5 ${theme === t.id ? "border-maroon-700 bg-maroon-50" : "border-line"}`}>
                <input type="radio" name="theme" value={t.id} checked={theme === t.id} onChange={() => setTheme(t.id)} className="sr-only" />
                <span className="size-6 rounded-full" style={{ background: t.color }} aria-hidden />
                <span className="font-semibold">{t.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" loading={busy} className="self-start">Save details</Button>
      </form>
    </Card>
  );
}

function CoverCard() {
  const { id, wedding: w, refresh } = useWedding();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function upload(file: File) {
    if (file.size > 5 * 1024 * 1024) return toast("Photo must be 5 MB or smaller", "error");
    const form = new FormData();
    form.append("file", file);
    setBusy(true);
    try {
      await api(`/weddings/${id}/cover`, { form });
      await refresh();
      toast("Photo updated");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Upload failed", "error");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }
  async function remove() {
    setBusy(true);
    try { await api(`/weddings/${id}/cover`, { method: "DELETE" }); await refresh(); } finally { setBusy(false); }
  }
  return (
    <Card>
      <h3 className="text-2xl font-semibold">Cover photo</h3>
      <p className="mb-4 text-muted">A photo of the two of you, or your invitation design. JPG, PNG or WebP up to 5 MB.</p>
      <div className="flex flex-wrap items-center gap-5">
        {w.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={w.coverImageUrl} alt="Current cover" className="h-36 w-56 rounded-2xl border border-line object-cover" />
        ) : (
          <div className="flex h-36 w-56 items-center justify-center rounded-2xl border border-dashed border-line-strong text-muted">No photo yet</div>
        )}
        <div className="flex flex-col gap-2">
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id="cover-file" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <Button variant="secondary" loading={busy} onClick={() => input.current?.click()}>{w.coverImageUrl ? "Change photo" : "Upload photo"}</Button>
          {w.coverImageUrl && <Button variant="ghost" disabled={busy} onClick={remove}>Remove</Button>}
        </div>
      </div>
    </Card>
  );
}

function UpiCard() {
  const { wedding: w } = useWedding();
  const { busy, fields, error, save } = useSave();
  const [vpa, setVpa] = useState(w.upiId ?? "");
  const [payee, setPayee] = useState(w.upiPayeeName ?? "");
  const [amounts, setAmounts] = useState(w.suggestedAmounts.join(", "));
  const valid = VPA_RE.test(vpa.trim());
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const list = amounts.split(/[,\s]+/).map((s) => Number(s.replace(/[^\d]/g, ""))).filter((n) => n > 0);
    save({ upiId: vpa.trim() || null, upiPayeeName: payee || null, suggestedAmounts: list }, "UPI details saved");
  };
  return (
    <Card id="upi" className="scroll-mt-24">
      <h3 className="text-2xl font-semibold">Where Shagun goes</h3>
      <p className="mb-4 text-muted">
        Guests pay this UPI ID directly from their own UPI app. The money goes straight to this bank account — DigiShagun never holds it.
        Use the couple&apos;s or a parent&apos;s UPI ID.
      </p>
      <div className="grid gap-6 md:grid-cols-[1fr_auto]">
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          {error && <Alert tone="error">{error}</Alert>}
          <Field label="UPI ID" hint="Find it in GPay / PhonePe / Paytm under your profile, e.g. riya.sharma@okhdfcbank" error={fields.upiId ?? (vpa && !valid ? "That doesn't look like a UPI ID (name@bank)" : undefined)}>
            {(p) => <Input {...p} value={vpa} onChange={(e) => setVpa(e.target.value)} placeholder="name@okhdfcbank" autoCapitalize="none" autoCorrect="off" spellCheck={false} />}
          </Field>
          <Field label="Name guests will see in their UPI app" error={fields.upiPayeeName}>
            {(p) => <Input {...p} value={payee} onChange={(e) => setPayee(e.target.value)} maxLength={80} />}
          </Field>
          <Field label="Suggested amounts (₹)" hint="Comma separated. Auspicious amounts like 501, 1100, 2100, 5100." error={fields.suggestedAmounts}>
            {(p) => <Input {...p} value={amounts} onChange={(e) => setAmounts(e.target.value)} inputMode="numeric" />}
          </Field>
          <Alert tone="warn">
            Before sharing, scan the QR with your own phone and send ₹1 to check it reaches the right account.
          </Alert>
          <Button type="submit" loading={busy} className="self-start">Save UPI details</Button>
        </form>
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-white p-4 text-center">
          {valid ? (
            <>
              <QrCode value={upiUri({ vpa: vpa.trim(), name: payee })} size={180} label="UPI QR preview" />
              <UpiMark />
              <p className="text-sm font-semibold">Scan &amp; Pay with any UPI app</p>
              <p className="break-all text-sm text-muted">UPI ID: {vpa.trim()}</p>
            </>
          ) : (
            <p className="flex h-48 w-48 items-center justify-center text-muted">QR preview appears when you enter a UPI ID</p>
          )}
        </div>
      </div>
      <p className="mt-4 text-[0.95rem] text-muted">Suggested: {amounts.split(/[,\s]+/).filter(Boolean).map((a) => inr(Number(a.replace(/[^\d]/g, "")) || 0)).join(" · ")}</p>
    </Card>
  );
}

function EventsCard() {
  const { id, limits, refresh } = useWedding();
  const toast = useToast();
  const { data, mutate } = useSWR<{ events: WeddingEvent[] }>(`/weddings/${id}/events`, fetcher);
  const [editing, setEditing] = useState<WeddingEvent | "new" | null>(null);
  const events = data?.events ?? [];

  async function remove(ev: WeddingEvent) {
    if (!confirm(`Remove “${ev.name}”? Gifts tagged to it stay in your ledger.`)) return;
    try {
      await api(`/weddings/${id}/events/${ev.id}`, { method: "DELETE" });
      await mutate(); await refresh();
    } catch (e) { toast(e instanceof ApiError ? e.message : "Couldn't remove", "error"); }
  }
  async function move(i: number, dir: -1 | 1) {
    const ids = events.map((e) => e.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    mutate({ events: ids.map((eid) => events.find((e) => e.id === eid)!) }, { revalidate: false });
    await api(`/weddings/${id}/events/reorder`, { body: { ids } }).catch(() => mutate());
  }

  return (
    <Card id="events" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-2xl font-semibold">Events</h3>
          <p className="text-muted">{events.length} of {limits.events} on your plan</p>
        </div>
        <Button onClick={() => setEditing("new")} disabled={events.length >= limits.events}>+ Add event</Button>
      </div>
      {events.length >= limits.events && <Alert tone="info" className="mb-4">Need more functions? <Link href={`/dashboard/w/${id}/plan`} className="font-semibold underline">Upgrade your plan</Link>.</Alert>}
      {!data ? <PageLoader /> : events.length === 0 ? (
        <p className="text-muted">No events yet. Add Mehendi, Haldi, Sangeet, Wedding, Reception…</p>
      ) : (
        <ul className="divide-y divide-line">
          {events.map((ev, i) => (
            <li key={ev.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-lg font-semibold">{ev.name}</p>
                <p className="text-muted">{[ev.startsAt ? dateTime(ev.startsAt) : null, ev.venue].filter(Boolean).join(" · ") || "Details to come"}</p>
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${ev.name} up`}>↑</Button>
                <Button size="sm" variant="ghost" onClick={() => move(i, 1)} disabled={i === events.length - 1} aria-label={`Move ${ev.name} down`}>↓</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(ev)}>Edit</Button>
                <Button size="sm" variant="ghost" className="text-bad" onClick={() => remove(ev)}>Remove</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Add event" : "Edit event"}>
        {editing && (
          <EventForm
            weddingId={id}
            event={editing === "new" ? null : editing}
            onDone={async () => { setEditing(null); await mutate(); await refresh(); toast("Event saved"); }}
          />
        )}
      </Modal>
    </Card>
  );
}

const EVENT_NAMES = ["Roka", "Engagement", "Haldi", "Mehendi", "Sangeet", "Wedding", "Pheras", "Reception"];

function EventForm({ weddingId, event, onDone }: { weddingId: string; event: WeddingEvent | null; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [name, setName] = useState(event?.name ?? "");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      name,
      startsAt: fromLocalInput(String(f.get("startsAt") ?? "")),
      venue: f.get("venue") || null,
      address: f.get("address") || null,
      mapUrl: f.get("mapUrl") || null,
      dressCode: f.get("dressCode") || null,
    };
    setBusy(true); setError(null); setFields({});
    try {
      if (event) await api(`/weddings/${weddingId}/events/${event.id}`, { method: "PATCH", body });
      else await api(`/weddings/${weddingId}/events`, { body });
      onDone();
    } catch (err) {
      if (err instanceof ApiError) { setError(err.message); setFields(err.fields); }
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Event name" error={fields.name}>
        {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} list="event-names" maxLength={60} required autoFocus />}
      </Field>
      <datalist id="event-names">{EVENT_NAMES.map((n) => <option key={n} value={n} />)}</datalist>
      <Field label="Date & time" optional error={fields.startsAt}>
        {(p) => <Input {...p} name="startsAt" type="datetime-local" defaultValue={toLocalInput(event?.startsAt ?? null)} />}
      </Field>
      <Field label="Venue" optional error={fields.venue}>{(p) => <Input {...p} name="venue" defaultValue={event?.venue ?? ""} maxLength={120} placeholder="Rambagh Palace" />}</Field>
      <Field label="Address" optional error={fields.address}>{(p) => <Textarea {...p} name="address" rows={2} defaultValue={event?.address ?? ""} maxLength={300} />}</Field>
      <Field label="Google Maps link" optional hint="Open the venue in Google Maps → Share → Copy link" error={fields.mapUrl}>
        {(p) => <Input {...p} name="mapUrl" type="url" defaultValue={event?.mapUrl ?? ""} placeholder="https://maps.app.goo.gl/…" />}
      </Field>
      <Field label="Dress code" optional error={fields.dressCode}>{(p) => <Input {...p} name="dressCode" defaultValue={event?.dressCode ?? ""} maxLength={80} placeholder="Shades of yellow" />}</Field>
      <Button type="submit" size="lg" loading={busy}>{event ? "Save event" : "Add event"}</Button>
    </form>
  );
}

function PublishCard() {
  const { id, wedding: w, refresh } = useWedding();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const planActive = w.planStatus === "active";
  async function setPublished(published: boolean) {
    setBusy(true); setError(null);
    try {
      await api(`/weddings/${id}/publish`, { body: { published } });
      await refresh();
      toast(published ? "Your page is live! 🎉" : "Page taken offline");
    } catch (e) {
      if (e instanceof ApiError) setError(e);
    } finally { setBusy(false); }
  }
  return (
    <Card id="publish" className="scroll-mt-24">
      <h3 className="text-2xl font-semibold">Publish</h3>
      {w.isPublished ? (
        <div className="mt-2 flex flex-col gap-3">
          <p>Your page is <b className="text-ok">live</b> at <a className="break-all font-semibold text-maroon-700 underline" href={`/w/${w.slug}`} target="_blank">{weddingUrl(w.slug)}</a></p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/dashboard/w/${id}/share`}>Share it</ButtonLink>
            <Button variant="secondary" loading={busy} onClick={() => setPublished(false)}>Take page offline</Button>
          </div>
        </div>
      ) : (
        <div className="mt-2 flex flex-col gap-3">
          <p className="text-muted">Guests can open your page and send Shagun once it&apos;s published.</p>
          <ul className="flex flex-col gap-1">
            <li>{w.upiId ? "✅" : "⬜"} UPI ID added</li>
            <li>{planActive ? "✅" : "⬜"} Plan chosen {!planActive && <Link href={`/dashboard/w/${id}/plan`} className="font-semibold text-maroon-700 underline">Choose a plan</Link>}</li>
          </ul>
          {error && <Alert tone="error">{error.message}</Alert>}
          <Button size="lg" className="self-start" loading={busy} disabled={!w.upiId || !planActive} onClick={() => setPublished(true)}>Publish my page</Button>
        </div>
      )}
      <SlugEditor />
    </Card>
  );
}

function SlugEditor() {
  const { wedding: w } = useWedding();
  const { busy, fields, error, save } = useSave();
  const [open, setOpen] = useState(false);
  if (w.isPublished) return null;
  return (
    <div className="mt-5 border-t border-line pt-4">
      {!open ? (
        <button className="font-semibold text-maroon-700 underline-offset-4 hover:underline" onClick={() => setOpen(true)}>Change page link ({w.slug})</button>
      ) : (
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (await save({ slug: String(f.get("slug")).toLowerCase() }, "Link updated")) setOpen(false);
          }}
        >
          <Field label="Page link" error={fields.slug ?? error ?? undefined} className="min-w-64 flex-1">
            {(p) => <Input {...p} name="slug" defaultValue={w.slug} pattern="[a-z0-9-]+" />}
          </Field>
          <Button type="submit" loading={busy}>Save</Button>
        </form>
      )}
    </div>
  );
}
