"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { inr } from "@/lib/format";
import type { PlansResponse } from "@/lib/types";
import { ButtonLink, Spinner } from "./ui";

export function Pricing() {
  const { data, error } = useSWR<PlansResponse>("/plans", fetcher);
  if (error) return <p className="text-center text-muted">Pricing is unavailable right now. Please refresh in a moment.</p>;
  if (!data) return <div className="flex justify-center py-10 text-muted"><Spinner /></div>;
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {data.plans.map((p) => {
        const featured = p.id === "premium";
        const price = p.pricePaise / 100;
        return (
          <div
            key={p.id}
            className={`relative flex flex-col rounded-[var(--radius-card)] border bg-paper p-6 ${featured ? "border-maroon-700 shadow-lg ring-1 ring-maroon-700" : "border-line"}`}
          >
            {featured && (
              <span className="absolute -top-3 left-6 rounded-full bg-maroon-700 px-3 py-0.5 text-sm font-semibold text-white">Most chosen</span>
            )}
            <h3 className="text-3xl font-bold text-maroon-700">{p.name}</h3>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl font-bold">{inr(price)}</span>
              {data.discountPercent > 0 && <span className="text-muted line-through">{inr(p.listPriceInr)}</span>}
            </div>
            <p className="text-muted">one time, per wedding · + 18% GST</p>
            <ul className="mt-5 flex flex-1 flex-col gap-2.5">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-ok" aria-hidden><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  {f}
                </li>
              ))}
            </ul>
            <ButtonLink href="/signup" variant={featured ? "primary" : "secondary"} className="mt-6">
              Start with {p.name}
            </ButtonLink>
          </div>
        );
      })}
    </div>
  );
}
