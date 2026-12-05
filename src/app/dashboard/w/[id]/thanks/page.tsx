"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { Alert, Badge, Button, Card, EmptyState, Field, PageLoader, Textarea, copyText, useToast } from "@/components/ui";
import { useWedding } from "@/components/wedding-context";
import { api, fetcher } from "@/lib/api";
import { coupleNames, dateShort, inr } from "@/lib/format";
import type { Gift, WeddingEvent } from "@/lib/types";

const TEMPLATES = {
  warm: "Dear {name},\n\nThank you so much for your blessings and your generous Shagun of {amount}{event}. It means the world to us and our families.\n\nWith love,\n{couple}",
  noAmount: "Dear {name},\n\nThank you for your love, blessings and thoughtful gift{event}. Having you with us made our celebration complete.\n\nWith love and gratitude,\n{couple}",
  short: "Dear {name}, thank you for your blessings and lovely gift! 🙏 — {couple}",
};

type Channel = "whatsapp" | "sms" | "copy";

export default function ThanksPage() {
  const { id, wedding } = useWedding();
  const toast = useToast();
  const gifts = useSWR<{ gifts: Gift[] }>(`/weddings/${id}/gifts`, fetcher);
  const events = useSWR<{ events: WeddingEvent[] }>(`/weddings/${id}/events`, fetcher);
  const [template, setTemplate] = useState(TEMPLATES.warm);
  const [show, setShow] = useState<"todo" | "done">("todo");

  const eventName = useMemo(() => new Map((events.data?.events ?? []).map((e) => [e.id, e.name])), [events.data]);
  const received = (gifts.data?.gifts ?? []).filter((g) => (g.status === "manual" || g.status === "verified") && g.giverName);
  const todo = received.filter((g) => !g.thankedAt);
  const done = received.filter((g) => g.thankedAt);
  const list = show === "todo" ? todo : done;

  const render = (g: Gift) =>
    template
      .replaceAll("{name}", g.giverName ?? "")
      .replaceAll("{amount}", g.amount ? inr(g.amount) : "gift")
      .replaceAll("{event}", g.eventId && eventName.get(g.eventId) ? ` at our ${eventName.get(g.eventId)}` : "")
      .replaceAll("{couple}", coupleNames(wedding));

  async function send(g: Gift, channel: Channel) {
    const message = render(g);
    const phone = (g.giverPhone ?? "").replace(/[^\d]/g, "");
    const waPhone = phone.length === 10 ? `91${phone}` : phone;
    if (channel === "whatsapp") window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    else if (channel === "sms") window.location.assign(`sms:${phone}?&body=${encodeURIComponent(message)}`);
    else if (!(await copyText(message))) return toast("Couldn't copy", "error");
    try {
      await api(`/weddings/${id}/thank-yous`, { body: { giftId: g.id, message, channel, sentTo: g.giverPhone } });
      gifts.mutate((d) => d && { gifts: d.gifts.map((x) => (x.id === g.id ? { ...x, thankedAt: new Date().toISOString() } : x)) }, { revalidate: false });
      toast(channel === "copy" ? "Copied — paste it anywhere" : "Marked as thanked");
    } catch {
      /* the message still went out; recording is best-effort */
    }
  }

  if (!gifts.data) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-3xl font-bold">Thank-you notes</h2>
        <p className="text-muted">Send a personal thank-you from your own WhatsApp or SMS. We fill in the details; you press send.</p>
      </div>

      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setTemplate(TEMPLATES.warm)}>Warm (with amount)</Button>
          <Button size="sm" variant="secondary" onClick={() => setTemplate(TEMPLATES.noAmount)}>Without amount</Button>
          <Button size="sm" variant="secondary" onClick={() => setTemplate(TEMPLATES.short)}>Short</Button>
        </div>
        <Field label="Your message" hint={<>Placeholders: <code>{"{name}"}</code> <code>{"{amount}"}</code> <code>{"{event}"}</code> <code>{"{couple}"}</code></>}>
          {(p) => <Textarea {...p} rows={6} value={template} onChange={(e) => setTemplate(e.target.value)} maxLength={900} />}
        </Field>
      </Card>

      <div className="flex gap-2" role="tablist">
        <Button role="tab" aria-selected={show === "todo"} variant={show === "todo" ? "primary" : "secondary"} size="sm" onClick={() => setShow("todo")}>To thank ({todo.length})</Button>
        <Button role="tab" aria-selected={show === "done"} variant={show === "done" ? "primary" : "secondary"} size="sm" onClick={() => setShow("done")}>Thanked ({done.length})</Button>
      </div>

      {received.length === 0 ? (
        <EmptyState title="No one to thank yet">Gifts appear here once they&apos;re marked received and have the giver&apos;s name.</EmptyState>
      ) : list.length === 0 ? (
        <Alert tone="success">{show === "todo" ? "Everyone has been thanked. 🙏" : "No thank-yous sent yet."}</Alert>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((g) => (
            <li key={g.id}>
              <Card className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-semibold">{g.giverName}</p>
                    <p className="text-muted">{g.amount ? inr(g.amount) : g.itemDescription} · {dateShort(g.giftedAt)}{g.giverPhone ? ` · ${g.giverPhone}` : " · no phone saved"}</p>
                  </div>
                  {g.thankedAt && <Badge className="bg-ok-bg text-ok">Thanked {dateShort(g.thankedAt)}</Badge>}
                </div>
                <p className="mt-3 whitespace-pre-line rounded-xl bg-ivory p-3 text-[0.98rem]">{render(g)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => send(g, "whatsapp")} className="bg-[#1f8a4c] hover:bg-[#18703d]">WhatsApp</Button>
                  <Button size="sm" variant="secondary" onClick={() => send(g, "sms")} disabled={!g.giverPhone}>SMS</Button>
                  <Button size="sm" variant="ghost" onClick={() => send(g, "copy")}>Copy</Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
