"use client";

import { useState } from "react";
import useSWR from "swr";
import { Alert, Badge, Button, Card, PageLoader, useToast } from "@/components/ui";
import { useWedding } from "@/components/wedding-context";
import { api, ApiError, fetcher } from "@/lib/api";
import { dateLong, dateShort, inr } from "@/lib/format";
import type { PlanId, PlansResponse } from "@/lib/types";

const RANK: Record<PlanId, number> = { essentials: 1, premium: 2, platinum: 3 };

type Checkout =
  | { mode: "pilot"; activated: true }
  | {
      mode: "razorpay"; keyId: string; razorpayOrderId: string; amountPaise: number; currency: string; planName: string;
      prefill: { name: string; email: string };
    };

interface RazorpayResponse { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open(): void; on(ev: string, cb: (r: unknown) => void): void };
  }
}

function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Couldn't load the payment window. Check your connection."));
    document.body.appendChild(s);
  });
}

export default function PlanPage() {
  const { id, wedding, usage, refresh } = useWedding();
  const toast = useToast();
  const plans = useSWR<PlansResponse>("/plans", fetcher);
  const [busy, setBusy] = useState<PlanId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const active = wedding.planStatus === "active" && wedding.plan;

  async function buy(plan: PlanId) {
    setBusy(plan); setError(null);
    try {
      const c = await api<Checkout>(`/weddings/${id}/plan/checkout`, { body: { plan } });
      if (c.mode === "pilot") {
        await refresh();
        toast("Plan activated 🎉");
        return;
      }
      await loadRazorpay();
      await new Promise<void>((resolve, reject) => {
        const rz = new window.Razorpay!({
          key: c.keyId,
          order_id: c.razorpayOrderId,
          amount: c.amountPaise,
          currency: c.currency,
          name: "DigiShagun",
          description: `${c.planName} plan · ${wedding.partnerOne} & ${wedding.partnerTwo}`,
          prefill: c.prefill,
          theme: { color: "#7a1f2b" },
          handler: async (r: RazorpayResponse) => {
            try {
              await api(`/weddings/${id}/plan/verify`, { body: r });
              resolve();
            } catch (e) { reject(e); }
          },
          modal: { ondismiss: () => reject(new ApiError(0, "dismissed", "")) },
        });
        rz.on("payment.failed", () => reject(new ApiError(0, "failed", "The payment didn't go through. No money was taken — please try again.")));
        rz.open();
      });
      await refresh();
      toast("Payment received — plan activated 🎉");
    } catch (e) {
      if (e instanceof ApiError && e.code === "dismissed") return;
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  }

  if (!plans.data) return <PageLoader />;
  const { checkout, discountPercent } = plans.data;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-3xl font-bold">Your plan</h2>
        {active ? (
          <p className="mt-1 text-lg">
            <Badge className="bg-ok-bg text-ok">Active</Badge> <b>{wedding.planName}</b> · page hosted until <b>{dateLong(wedding.planExpiresAt)}</b>
          </p>
        ) : wedding.planStatus === "expired" ? (
          <Alert tone="warn" className="mt-2">Your plan ended on {dateShort(wedding.planExpiresAt)} and the page is offline. Your ledger is safe — renew to bring the page back.</Alert>
        ) : (
          <p className="mt-1 text-muted">Pay once for this wedding. Everyone in the family shares it. No commission on Shagun — ever.</p>
        )}
      </div>

      {checkout === "pilot" && <Alert tone="info"><b>Pilot programme:</b> plans activate free of charge while we&apos;re testing with early families.</Alert>}
      {checkout === "unavailable" && <Alert tone="warn">Online payment isn&apos;t available right now. Please contact us to activate your plan.</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid gap-5 md:grid-cols-3">
        {plans.data.plans.map((p) => {
          const current = active && wedding.plan === p.id;
          const lower = active && RANK[p.id] < RANK[wedding.plan!];
          const tooSmall = usage.events > p.events || usage.guests > p.guests || usage.seats > p.seats;
          return (
            <Card key={p.id} className={`flex flex-col ${current ? "ring-2 ring-maroon-700" : ""}`}>
              <h3 className="text-3xl font-bold text-maroon-700">{p.name}</h3>
              <p className="mt-2">
                <span className="text-3xl font-bold">{inr(p.pricePaise / 100)}</span>{" "}
                {discountPercent > 0 && <span className="text-muted line-through">{inr(p.listPriceInr)}</span>}
              </p>
              <p className="text-muted">+ {inr(p.gstPaise / 100)} GST = <b>{inr(p.totalPaise / 100)}</b></p>
              <ul className="mt-4 flex flex-1 flex-col gap-1.5 text-[0.98rem]">
                {p.features.map((f) => <li key={f}>✓ {f}</li>)}
              </ul>
              <div className="mt-5">
                {current ? (
                  <Button variant="secondary" className="w-full" disabled>Current plan</Button>
                ) : lower ? (
                  <Button variant="secondary" className="w-full" disabled>Included in your plan</Button>
                ) : tooSmall ? (
                  <p className="text-[0.95rem] text-muted">Too small for what you&apos;ve set up ({usage.events} events, {usage.guests} guests, {usage.seats} family seats).</p>
                ) : (
                  <Button className="w-full" loading={busy === p.id} disabled={!!busy || checkout === "unavailable"} onClick={() => buy(p.id)}>
                    {active ? `Upgrade to ${p.name}` : `Choose ${p.name}`}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
      <p className="text-[0.95rem] text-muted">
        Prices in INR, plus 18% GST. Shagun from guests is never charged — it goes straight to your UPI ID.
      </p>
    </div>
  );
}
