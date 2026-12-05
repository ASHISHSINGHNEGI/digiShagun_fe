"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { inr } from "@/lib/format";
import type { PublicWedding } from "@/lib/types";
import { isLikelyMobile, upiUri } from "@/lib/upi";
import { QrCode } from "./qr";
import { UpiMark } from "./upi-mark";
import { Alert, copyText, useToast } from "./ui";

type Step = "details" | "confirm" | "pay-desktop" | "returned" | "thanks";
interface Pending { giftId: string; key: string; amount: number; name: string | null }

const STORE = (slug: string) => `ds-shagun-${slug}`;
const noSubscribe = () => () => {};

function readSaved(raw: string | null): Pending | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Pending;
    return p && typeof p.giftId === "string" && typeof p.key === "string" ? p : null;
  } catch {
    return null;
  }
}

/**
 * The guest flow. Big buttons, few screens, plain words. We record the gift as
 * "awaiting confirmation" — the family marks it received when they see the money.
 */
export function GiveShagun({ w }: { w: PublicWedding }) {
  const toast = useToast();
  const couple = `${w.partnerOne} & ${w.partnerTwo}`;
  const payee = w.upiPayeeName || couple;
  const [rawStep, setStep] = useState<Step>("details");
  const [amount, setAmount] = useState<number | null>(w.suggestedAmounts[1] ?? w.suggestedAmounts[0] ?? null);
  const [custom, setCustom] = useState("");
  const [name, setName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [eventId, setEventId] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [alreadyPaid, setAlreadyPaid] = useState(false);
  const [ownPending, setPending] = useState<Pending | null>(null);
  const [dismissedSaved, setDismissedSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Browser-only values, read without a hydration mismatch (server snapshot = defaults).
  const mobile = useSyncExternalStore(noSubscribe, isLikelyMobile, () => false);
  const savedRaw = useSyncExternalStore(noSubscribe, () => sessionStorage.getItem(STORE(w.slug)), () => null);
  // A guest coming back from their UPI app after the page reloaded resumes at "did it go through?".
  const saved = dismissedSaved ? null : readSaved(savedRaw);
  const pending = ownPending ?? saved;
  const step: Step = rawStep === "details" && !ownPending && saved ? "returned" : rawStep;

  const finalAmount = custom ? Math.floor(Number(custom.replace(/[^\d]/g, ""))) : amount;
  const giverName = anonymous ? null : name.trim() || null;
  const note = `Shagun for ${couple}`;
  const payLink = (amt: number) => upiUri({ vpa: w.upiId, name: payee, amount: amt, note });

  async function record(paid: boolean): Promise<Pending> {
    const key = crypto.randomUUID();
    const r = await api<{ giftId: string }>(`/public/weddings/${w.slug}/gifts`, {
      body: {
        amount: finalAmount, idempotencyKey: key, giverName, message: message.trim() || null,
        eventId: eventId || null, giverPhone: phone.trim() || null, alreadyPaid: paid, website: honeypot || undefined,
      },
    });
    return { giftId: r.giftId, key, amount: finalAmount!, name: giverName };
  }

  function onDetails(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!finalAmount || finalAmount < 1) return setError("Please choose or type an amount.");
    if (finalAmount > 200000) return setError("For amounts above ₹2,00,000 please pay with your bank app directly.");
    if (alreadyPaid) return void submitAlreadyPaid();
    setStep("confirm");
  }

  async function submitAlreadyPaid() {
    setBusy(true);
    try {
      const p = await record(true);
      setPending(p);
      setStep("thanks");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't record your blessing. Please try again.");
    } finally { setBusy(false); }
  }

  async function payNow() {
    setBusy(true); setError(null);
    try {
      if (mobile) {
        const p = await record(false);
        setPending(p);
        sessionStorage.setItem(STORE(w.slug), JSON.stringify(p));
        setStep("returned");
        window.location.assign(payLink(p.amount));
      } else {
        setStep("pay-desktop");
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't start the payment. Please try again.");
    } finally { setBusy(false); }
  }

  async function confirmPaid() {
    setBusy(true);
    try {
      if (pending) {
        await api(`/public/gifts/${pending.giftId}/confirm`, { body: { idempotencyKey: pending.key } }).catch(() => {});
      } else {
        setPending(await record(true));
      }
      sessionStorage.removeItem(STORE(w.slug));
      if (!ownPending && saved) setPending(saved);
      setDismissedSaved(true);
      setStep("thanks");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  function startOver() {
    sessionStorage.removeItem(STORE(w.slug));
    setDismissedSaved(true);
    setPending(null); setAlreadyPaid(false); setError(null); setStep("details");
  }

  const accentBtn = "min-h-14 w-full rounded-2xl bg-[var(--accent)] px-6 text-xl font-semibold text-white shadow-md hover:bg-[var(--accent-dark)] disabled:opacity-60";
  const plainBtn = "min-h-12 w-full rounded-2xl border-2 border-[var(--accent)] px-5 text-lg font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)]";

  return (
    <div className="ornate mx-auto w-full max-w-lg rounded-[1.75rem] p-6 shadow-xl sm:p-8">
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      {step === "details" && (
        <form onSubmit={onDetails} className="flex flex-col gap-5" noValidate>
          <div className="text-center">
            <h2 className="font-display text-4xl font-bold text-[var(--accent)]">{alreadyPaid ? "Tell the family" : "Give Shagun"}</h2>
            <p className="mt-1 text-muted">
              {alreadyPaid ? "Already paid by scanning the QR? Let them know it was you." : `Your blessing goes straight to ${payee}'s bank account by UPI.`}
            </p>
          </div>

          <fieldset>
            <legend className="mb-2 text-lg font-semibold">Amount</legend>
            <div className="grid grid-cols-3 gap-2.5">
              {w.suggestedAmounts.map((a) => (
                <button
                  type="button" key={a}
                  onClick={() => { setAmount(a); setCustom(""); }}
                  aria-pressed={!custom && amount === a}
                  className={`min-h-14 rounded-2xl border-2 text-lg font-bold tabular-nums transition-colors ${
                    !custom && amount === a ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-line-strong bg-white hover:border-[var(--accent)]"
                  }`}
                >
                  {inr(a)}
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2 rounded-2xl border-2 border-line-strong bg-white px-4 focus-within:border-[var(--accent)]">
              <span className="text-xl font-semibold text-muted">₹</span>
              <input
                inputMode="numeric" placeholder="Other amount" value={custom}
                onChange={(e) => setCustom(e.target.value.replace(/[^\d]/g, "").slice(0, 7))}
                className="min-h-14 w-full bg-transparent text-xl outline-none" aria-label="Other amount in rupees"
              />
            </label>
          </fieldset>

          {w.events.length > 1 && (
            <label className="flex flex-col gap-1.5">
              <span className="text-lg font-semibold">For which function? <span className="font-normal text-muted">(optional)</span></span>
              <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="min-h-12 rounded-xl border border-line-strong bg-white px-3 text-base">
                <option value="">The wedding</option>
                {w.events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-lg font-semibold">Your name</span>
            <input
              value={name} onChange={(e) => setName(e.target.value)} disabled={anonymous} maxLength={120} autoComplete="name"
              placeholder="e.g. Sunita & Ramesh Gupta" className="min-h-12 rounded-xl border border-line-strong bg-white px-4 text-base disabled:bg-ivory"
            />
          </label>
          <label className="-mt-2 flex items-center gap-2.5">
            <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="size-5 accent-[var(--accent)]" />
            Give anonymously
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-lg font-semibold">Blessing for the couple <span className="font-normal text-muted">(optional)</span></span>
            <textarea
              value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} rows={3}
              placeholder="Wishing you a lifetime of love and happiness!" className="rounded-xl border border-line-strong bg-white px-4 py-3 text-base"
            />
          </label>

          <details className="rounded-xl border border-line px-4 py-3">
            <summary className="cursor-pointer font-semibold">Add your phone number (optional)</summary>
            <input
              value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" maxLength={16} autoComplete="tel"
              placeholder="So the family can thank you" className="mt-3 min-h-12 w-full rounded-xl border border-line-strong bg-white px-4 text-base"
            />
          </details>

          {/* Honeypot for bots — hidden from people and screen readers */}
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} name="website" className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden />

          <button type="submit" className={accentBtn} disabled={busy}>
            {alreadyPaid ? `Record my ${finalAmount ? inr(finalAmount) : ""} blessing` : `Continue${finalAmount ? ` with ${inr(finalAmount)}` : ""}`}
          </button>
          <p className="text-center text-[0.92rem] text-muted">
            Your name and message are shared only with the couple&apos;s family. We never see your UPI PIN or bank details.
          </p>
        </form>
      )}

      {step === "confirm" && finalAmount && (
        <div className="flex flex-col gap-5 text-center">
          <h2 className="font-display text-3xl font-bold text-[var(--accent)]">Please check</h2>
          <p className="text-xl leading-relaxed">
            You are sending <b className="text-2xl">{inr(finalAmount)}</b> to <b>{payee}</b> through UPI.
          </p>
          <p className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-[0.98rem]">
            UPI ID: <b className="break-all">{w.upiId}</b>
          </p>
          <button className={accentBtn} onClick={payNow} disabled={busy}>
            {mobile ? `Pay ${inr(finalAmount)} with UPI app` : "Show QR to scan"}
          </button>
          <button className={plainBtn} onClick={() => setStep("details")}>Go back</button>
          {mobile && <p className="text-[0.95rem] text-muted">Your UPI app (GPay, PhonePe, Paytm…) will open. Enter your UPI PIN there, then come back here.</p>}
        </div>
      )}

      {step === "pay-desktop" && finalAmount && (
        <div className="flex flex-col items-center gap-4 text-center">
          <h2 className="font-display text-3xl font-bold text-[var(--accent)]">Scan with your phone</h2>
          <p>Open any UPI app on your phone and scan this code. The amount is filled in for you.</p>
          <div className="rounded-2xl border border-line bg-white p-3">
            <QrCode value={payLink(finalAmount)} size={220} label={`UPI QR to pay ${inr(finalAmount)}`} />
          </div>
          <UpiMark />
          <p className="font-semibold">Scan &amp; Pay with any UPI app</p>
          <p className="text-muted">UPI ID: {w.upiId} · {inr(finalAmount)}</p>
          <button className={accentBtn} onClick={confirmPaid} disabled={busy}>I&apos;ve paid</button>
          <button className={plainBtn} onClick={() => setStep("details")}>Go back</button>
        </div>
      )}

      {step === "returned" && pending && (
        <div className="flex flex-col gap-4 text-center">
          <h2 className="font-display text-3xl font-bold text-[var(--accent)]">Did your payment go through?</h2>
          <p className="text-lg">{inr(pending.amount)} to {payee}</p>
          <button className={accentBtn} onClick={confirmPaid} disabled={busy}>Yes, payment done ✓</button>
          <button className={plainBtn} onClick={() => window.location.assign(payLink(pending.amount))}>Open UPI app again</button>
          <div className="rounded-2xl bg-ivory p-4 text-left text-[0.98rem]">
            <p className="font-semibold">UPI app didn&apos;t open, or showed an error?</p>
            <p className="mt-1 text-muted">Open your UPI app yourself, choose “Pay to UPI ID” and paste this:</p>
            <div className="mt-2 flex items-center gap-2">
              <code className="flex-1 break-all rounded-lg bg-white px-3 py-2">{w.upiId}</code>
              <button className="rounded-lg border border-line-strong px-3 py-2 font-semibold" onClick={async () => toast((await copyText(w.upiId)) ? "UPI ID copied" : "Couldn't copy")}>Copy</button>
            </div>
          </div>
          <button className="font-semibold text-muted underline" onClick={startOver}>Start again</button>
        </div>
      )}

      {step === "thanks" && (
        <div className="flex flex-col items-center gap-4 text-center">
          <svg viewBox="0 0 48 48" className="size-16 text-gold-500" aria-hidden fill="none">
            <path d="M24 6c3 5 5 8 5 11a5 5 0 0 1-10 0c0-3 2-6 5-11z" fill="currentColor" />
            <path d="M6 28h36c-2 7-9 12-18 12S8 35 6 28z" fill="currentColor" opacity="0.55" />
          </svg>
          <h2 className="font-display text-4xl font-bold text-[var(--accent)]">Thank you{pending?.name ? `, ${pending.name.split(" ")[0]}` : ""}!</h2>
          <p className="text-lg">
            Your blessing for {couple} has been recorded. It will show as confirmed once the transfer reaches the family&apos;s bank.
          </p>
          <button className={plainBtn} onClick={startOver}>Send another blessing</button>
        </div>
      )}

      {step === "details" && !alreadyPaid && (
        <button className="mt-5 w-full text-center font-semibold text-[var(--accent)] underline underline-offset-4" onClick={() => setAlreadyPaid(true)}>
          Already paid by scanning the QR? Tell the family →
        </button>
      )}
      {step === "details" && alreadyPaid && (
        <button className="mt-5 w-full text-center font-semibold text-muted underline" onClick={() => setAlreadyPaid(false)}>← I haven&apos;t paid yet</button>
      )}
    </div>
  );
}
