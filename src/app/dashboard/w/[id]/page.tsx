"use client";

import Link from "next/link";
import useSWR from "swr";
import { GiftsByEventChart, MethodSplit, ReceivedOverTimeChart } from "@/components/charts";
import { Alert, ButtonLink, Card, PageLoader, StatusBadge } from "@/components/ui";
import { useWedding } from "@/components/wedding-context";
import { fetcher } from "@/lib/api";
import { inr, num, relative } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/site";
import type { GiftSummary } from "@/lib/types";

export default function Overview() {
  const { id, wedding, usage } = useWedding();
  const { data, error } = useSWR<{ summary: GiftSummary }>(`/weddings/${id}/gifts/summary`, fetcher, { refreshInterval: 30_000 });
  const base = `/dashboard/w/${id}`;

  const checklist = [
    { done: usage.events > 0, label: "Add your events (Mehendi, Sangeet, Wedding…)", href: `${base}/page#events` },
    { done: !!wedding.upiId, label: "Add the UPI ID where Shagun should go", href: `${base}/page#upi` },
    { done: wedding.planStatus === "active", label: "Choose a plan", href: `${base}/plan` },
    { done: wedding.isPublished, label: "Publish your page", href: `${base}/page#publish` },
    { done: false, label: "Share the link with family on WhatsApp", href: `${base}/share`, optional: true },
  ];
  const setupLeft = checklist.filter((c) => !c.done && !c.optional).length;

  return (
    <div className="flex flex-col gap-6">
      {setupLeft > 0 && (
        <Card className="border-gold-300 bg-gold-100/50">
          <h2 className="text-2xl font-semibold">Get your page ready · {checklist.length - 1 - setupLeft} of {checklist.length - 1} done</h2>
          <ol className="mt-4 flex flex-col gap-2">
            {checklist.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-paper">
                  <span className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 ${c.done ? "border-ok bg-ok text-white" : "border-line-strong"}`} aria-hidden>
                    {c.done && <svg viewBox="0 0 16 16" className="size-4"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>}
                  </span>
                  <span className={c.done ? "text-muted line-through" : "font-semibold"}>{c.label}</span>
                  <span className="sr-only">{c.done ? "(done)" : "(to do)"}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      )}

      {error && <Alert tone="error">{error.message}</Alert>}
      {!data ? <PageLoader /> : <SummaryView s={data.summary} base={base} />}
    </div>
  );
}

function SummaryView({ s, base }: { s: GiftSummary; base: string }) {
  const hasTagged = s.byEvent.some((e) => e.received > 0);
  return (
    <>
      {/* Headline numbers */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Shagun received" value={inr(s.receivedTotal)} sub={`${num(s.receivedCount)} gifts confirmed`} accent />
        <Stat label="Awaiting confirmation" value={inr(s.pendingTotal)} sub={`${num(s.pendingCount)} reported by guests`} />
        <Stat label="Average gift" value={inr(s.averageGift)} sub="of confirmed money gifts" />
        <Stat label="Gift items" value={num(s.giftItemCount)} sub="non-money gifts recorded" />
      </div>

      {s.pendingCount > 0 && (
        <Alert tone="warn" className="flex flex-wrap items-center justify-between gap-3">
          <span>
            <b>{s.pendingCount} gift{s.pendingCount === 1 ? "" : "s"}</b> waiting for you to check.
            {s.pendingGuestSaidPaid > 0 && <> {s.pendingGuestSaidPaid} guest{s.pendingGuestSaidPaid === 1 ? " says" : "s say"} they&apos;ve paid.</>}{" "}
            Look for them in your bank or UPI app, then mark them received.
          </span>
          <ButtonLink href={`${base}/ledger?status=pending`} size="sm" variant="secondary">Review now</ButtonLink>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-2xl font-semibold">Received by event</h2>
          <p className="mb-4 text-muted">Confirmed Shagun, tagged to each function</p>
          {hasTagged ? <GiftsByEventChart data={s.byEvent} /> : <p className="text-muted">Gifts will appear here once they&apos;re received and tagged to an event.</p>}
        </Card>
        <Card>
          <h2 className="text-2xl font-semibold">Digital vs cash</h2>
          <p className="mb-5 text-muted">How confirmed Shagun arrived</p>
          <MethodSplit digital={s.digitalTotal} cash={s.cashTotal} other={s.otherTotal} />
        </Card>
      </div>

      <Card>
        <h2 className="text-2xl font-semibold">Total received over time</h2>
        <p className="mb-4 text-muted">Running total of confirmed Shagun</p>
        {s.byDay.length > 1 ? <ReceivedOverTimeChart data={s.byDay} /> : <p className="text-muted">The trend appears after gifts arrive on more than one day.</p>}
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">Latest blessings</h2>
          <Link href={`${base}/ledger`} className="font-semibold text-maroon-700 hover:underline">Full ledger →</Link>
        </div>
        {s.recent.length === 0 ? (
          <p className="text-muted">No gifts yet. Share your page so family can send their blessings.</p>
        ) : (
          <ul className="divide-y divide-line">
            {s.recent.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-semibold">{g.giverName ?? "Anonymous guest"} <span className="font-normal text-muted">· {METHOD_LABEL[g.method]} · {relative(g.createdAt)}</span></p>
                  {g.message && <p className="text-muted">“{g.message}”</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold tabular-nums">{g.method === "gift_item" && !g.amount ? g.itemDescription : inr(g.amount)}</span>
                  <StatusBadge status={g.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <div className={`rounded-[var(--radius-card)] border p-5 ${accent ? "border-maroon-700 bg-maroon-700 text-white" : "border-line bg-paper"}`}>
      <p className={accent ? "text-white/80" : "text-muted"}>{label}</p>
      <p className="mt-1 font-display text-4xl font-bold tabular-nums">{value}</p>
      <p className={`mt-1 text-[0.92rem] ${accent ? "text-white/75" : "text-muted"}`}>{sub}</p>
    </div>
  );
}
