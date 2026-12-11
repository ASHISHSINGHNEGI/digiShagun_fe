"use client";

import Link from "next/link";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { inr } from "@/lib/format";
import type { PlansResponse } from "@/lib/types";
import { CheckIcon } from "./icons";
import { Spinner } from "./ui";

export function Pricing() {
  const { data, error } = useSWR<PlansResponse>("/plans", fetcher);
  if (error) {
    return (
      <p className="text-center font-body text-body-md text-light-on-surface-variant">
        Pricing is unavailable right now. Please refresh in a moment.
      </p>
    );
  }
  if (!data) {
    return (
      <div className="flex justify-center py-10 text-light-on-surface-variant">
        <Spinner />
      </div>
    );
  }

  const single = data.plans.length === 1;

  return (
    <div className={single ? "w-full max-w-md mx-auto" : "grid w-full gap-gutter-lg md:grid-cols-3 items-stretch"}>
      {data.plans.map((p) => {
        const featured = p.id === "premium" || single;
        const price = p.pricePaise / 100;
        return (
          <article
            key={p.id}
            className={`relative flex flex-col justify-between gap-gutter-lg rounded-lg bg-light-surface-container-lowest p-gutter-lg md:p-gutter-xl shadow-[0_12px_32px_rgba(91,2,17,0.08)] ${
              featured ? "border-2 border-light-primary" : "border border-light-outline-variant"
            }`}
          >
            {featured && !single && (
              <span className="absolute -top-3 left-6 rounded-full bg-gold-soft px-gutter-md py-gutter-xs font-label text-label-sm text-on-gold-soft">
                Most chosen
              </span>
            )}

            <div className="flex flex-col gap-gutter-lg">
              <header className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
                <div>
                  <h3 className="font-headline text-headline-sm text-light-primary">{p.name}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant text-balance">
                    दोनों परिवारों के लिए एक बार का शुल्क
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-baseline justify-end gap-gutter-xs">
                    <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary tabular-nums">
                      {inr(price)}
                    </span>
                    {data.discountPercent > 0 && (
                      <span className="font-body text-body-sm text-light-on-surface-variant line-through tabular-nums">
                        {inr(p.listPriceInr)}
                      </span>
                    )}
                  </div>
                  <span className="block font-body text-body-sm text-light-on-surface-variant">
                    one-time · + 18% GST
                  </span>
                </div>
              </header>

              <ul className="flex flex-col gap-gutter-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-gutter-sm">
                    <CheckIcon className="size-5 mt-0.5 text-light-tertiary shrink-0" />
                    <span className="font-body text-body-md text-light-on-surface">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <footer>
              <Link
                href="/signup"
                className={`w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md min-h-[48px] rounded-[10px] font-label text-label-lg whitespace-nowrap transition-colors duration-150 ease-out ${
                  featured
                    ? "bg-light-primary-container text-light-on-primary-container hover:bg-light-primary"
                    : "bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-parchment-card"
                }`}
              >
                Start with {p.name} — {inr(price)}
              </Link>
            </footer>
          </article>
        );
      })}
    </div>
  );
}
