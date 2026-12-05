import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Suspense } from "react";
import { GiveShagun } from "@/components/give-shagun";
import { UpiMark } from "@/components/upi-mark";
import { CopyUpiButton } from "@/components/copy-upi";
import { Diya, PageLoader } from "@/components/ui";
import { dateLong, timeOnly } from "@/lib/format";
import type { PublicWedding, WeddingEvent } from "@/lib/types";
import { upiUri } from "@/lib/upi";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

async function getWedding(slug: string): Promise<PublicWedding | null> {
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) return null;
  const res = await fetch(`${API_URL}/v1/public/weddings/${slug}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Backend returned ${res.status}`);
  return ((await res.json()) as { wedding: PublicWedding }).wedding;
}

export async function generateMetadata({ params }: PageProps<"/w/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const w = await getWedding(slug).catch(() => null);
  if (!w) return { title: "Wedding", robots: { index: false } };
  const title = `${w.partnerOne} & ${w.partnerTwo}'s Wedding`;
  return {
    title,
    description: w.headline ?? `Celebrate with ${w.partnerOne} & ${w.partnerTwo}${w.weddingDate ? ` on ${dateLong(w.weddingDate)}` : ""} and send your blessings.`,
    // Wedding pages are shared privately; keep them out of search engines.
    robots: { index: false, follow: false },
    openGraph: { title, images: w.coverImageUrl ? [w.coverImageUrl] : undefined },
  };
}

export default function Page({ params }: PageProps<"/w/[slug]">) {
  return (
    <Suspense fallback={<PageLoader label="Opening the invitation…" />}>
      <Invitation params={params} />
    </Suspense>
  );
}

async function Invitation({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = await getWedding(slug);
  if (!w) notFound();
  const couple = `${w.partnerOne} & ${w.partnerTwo}`;
  const staticQr = await QRCode.toString(upiUri({ vpa: w.upiId, name: w.upiPayeeName || couple, note: `Shagun for ${couple}` }), {
    type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#2a1a1f", light: "#ffffff" },
  });

  return (
    <div className={`theme-${w.theme} min-h-screen bg-ivory`}>
      {/* Hero */}
      <header className="relative overflow-hidden">
        {w.coverImageUrl ? (
          <div className="relative h-[46vh] min-h-72 w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={w.coverImageUrl} alt={`${couple}`} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/10 to-ivory" />
          </div>
        ) : (
          <div className="h-28 bg-[var(--accent)]" />
        )}
        <div className={`relative mx-auto max-w-2xl px-5 text-center ${w.coverImageUrl ? "-mt-28" : "-mt-14"}`}>
          <div className="ornate rounded-[2rem] px-6 py-10 shadow-xl">
            <p className="text-sm uppercase tracking-[0.35em] text-gold-700">Shubh Vivah</p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-tight text-[var(--accent)] sm:text-6xl">
              {w.partnerOne}
              <span className="block font-display text-4xl text-gold-500">&amp;</span>
              {w.partnerTwo}
            </h1>
            {w.headline && <p className="mx-auto mt-4 max-w-md text-lg text-muted">{w.headline}</p>}
            <div className="divider-motif mx-auto my-6 max-w-xs"><Diya className="size-7" /></div>
            {w.weddingDate && <p className="text-xl font-semibold">{dateLong(w.weddingDate)}</p>}
            {w.city && <p className="text-lg text-muted">{w.city}</p>}
            <a href="#shagun" className="mt-7 inline-flex min-h-14 items-center rounded-2xl bg-[var(--accent)] px-8 text-xl font-semibold text-white shadow-md hover:bg-[var(--accent-dark)]">
              Give Shagun
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-2xl flex-col gap-12 px-5 py-12">
        {w.message && (
          <section className="text-center">
            <p className="whitespace-pre-line font-display text-2xl leading-relaxed text-ink/90">{w.message}</p>
          </section>
        )}

        {w.events.length > 0 && (
          <section aria-labelledby="events-h">
            <h2 id="events-h" className="text-center font-display text-4xl font-bold text-[var(--accent)]">Celebrations</h2>
            <ol className="mt-6 flex flex-col gap-4">
              {w.events.map((e) => <EventCard key={e.id} e={e} couple={couple} />)}
            </ol>
          </section>
        )}

        <section id="shagun" aria-labelledby="shagun-h" className="scroll-mt-6">
          <h2 id="shagun-h" className="sr-only">Give Shagun</h2>
          <GiveShagun w={w} />
        </section>

        <section aria-labelledby="qr-h" className="flex flex-col items-center gap-3 rounded-[1.75rem] border border-line bg-paper p-6 text-center">
          <h2 id="qr-h" className="font-display text-3xl font-bold text-[var(--accent)]">Or scan to pay</h2>
          <p className="text-muted">Using another phone? Scan this with any UPI app.</p>
          <div className="rounded-2xl border border-line bg-white p-3" role="img" aria-label="UPI QR code" dangerouslySetInnerHTML={{ __html: staticQr }} style={{ width: 236, height: 236 }} />
          <UpiMark className="text-base" />
          <p className="text-lg font-semibold">Scan &amp; Pay with any UPI app</p>
          <p className="text-lg">UPI ID: <b className="break-all">{w.upiId}</b></p>
          <CopyUpiButton upiId={w.upiId} />
        </section>

        <details className="rounded-2xl border border-line bg-paper px-5 py-4">
          <summary className="cursor-pointer text-lg font-semibold">How do I pay with UPI?</summary>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[1.02rem]">
            <li>Tap <b>Give Shagun</b>, choose an amount and add your name.</li>
            <li>Tap <b>Pay</b> — your UPI app (Google Pay, PhonePe, Paytm, BHIM or your bank&apos;s app) opens.</li>
            <li>Check the name and amount, then enter your UPI PIN in <b>your</b> app.</li>
            <li>Come back here and tap <b>Yes, payment done</b>.</li>
          </ol>
          <p className="mt-3 text-muted">On a computer? Scan the QR code with your phone&apos;s UPI app instead.</p>
        </details>
      </main>

      <footer className="border-t border-line bg-paper px-5 py-8 text-center text-[0.95rem] text-muted">
        <p>Payments go directly to {w.upiPayeeName || "the family"}&apos;s bank account through UPI. DigiShagun never holds your money and never asks for your PIN.</p>
        <p className="mt-2">
          Made with <Link href="/" className="font-semibold text-[var(--accent)]">DigiShagun</Link> · <Link href="/privacy" className="underline">Privacy</Link>
        </p>
      </footer>
    </div>
  );
}

function EventCard({ e, couple }: { e: WeddingEvent; couple: string }) {
  const start = e.startsAt ? new Date(e.startsAt) : null;
  const gcal = start
    ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${e.name} — ${couple}`)}&dates=${fmtCal(start)}/${fmtCal(new Date(start.getTime() + 3 * 3600_000))}&location=${encodeURIComponent([e.venue, e.address].filter(Boolean).join(", "))}`
    : null;
  return (
    <li className="rounded-[1.5rem] border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-3xl font-bold text-[var(--accent)]">{e.name}</h3>
        {start && <p className="text-lg font-semibold">{timeOnly(e.startsAt)}</p>}
      </div>
      {start && <p className="text-lg">{dateLong(e.startsAt)}</p>}
      {e.venue && <p className="mt-2 text-lg font-semibold">{e.venue}</p>}
      {e.address && <p className="text-muted">{e.address}</p>}
      {e.dressCode && <p className="mt-2"><span className="text-muted">Dress code:</span> {e.dressCode}</p>}
      {(e.mapUrl || gcal) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {e.mapUrl && (
            <a href={e.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-xl border-2 border-[var(--accent)] px-4 font-semibold text-[var(--accent)]">
              Directions
            </a>
          )}
          {gcal && (
            <a href={gcal} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-xl border border-line-strong px-4 font-semibold">
              Add to calendar
            </a>
          )}
        </div>
      )}
    </li>
  );
}

const fmtCal = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
